import argparse
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tarfile
import termios
from urllib.parse import urlsplit


def run(arguments, directory=None, environment=None):
    result = subprocess.run(arguments, cwd=directory, env=environment, capture_output=True, text=True, check=False)
    if result.returncode:
        raise ValueError('Command failed: ' + arguments[0] + '; exit code ' + str(result.returncode))
    return result.stdout.strip()


def git(*arguments, directory=None, environment=None):
    return run(['git', *arguments], directory, environment)


def clean_repository(directory):
    if git('status', '--porcelain', '--untracked-files=all', directory=directory):
        raise ValueError('Commit or resolve checkout changes before preparing publication.')


def safe_path(root, relative):
    path = root / relative
    if not path.resolve().is_relative_to(root) or path == root:
        raise ValueError('Path escapes checkout.')
    current = path
    while current != root:
        if current.is_symlink():
            raise ValueError('Publication paths must not be symbolic links.')
        current = current.parent
    return path


def site_repository(directory):
    repository = Path(git('rev-parse', '--show-toplevel', directory=directory)).resolve()
    if directory != repository:
        raise ValueError('Run at the root of the separate Site checkout.')
    manifest = safe_path(repository, '.openai/hosting.json')
    if not manifest.is_file():
        raise ValueError('Site hosting manifest missing.')
    origin = urlsplit(git('remote', 'get-url', 'origin', directory=repository))
    if origin.hostname != 'git.chatgpt-team.site':
        raise ValueError('Site origin required; canonical GitHub origins are refused.')
    hosting = json.loads(manifest.read_text())
    if not origin.path.endswith('/' + hosting['project_id'] + '.git'):
        raise ValueError('Site origin and manifest do not match.')
    return repository, hosting


def prepare_source(source, repository, hosting, archive, message):
    source = source.resolve()
    if source.is_relative_to(repository) or repository.is_relative_to(source):
        raise ValueError('Source and Site checkouts must be separate.')
    if Path(git('rev-parse', '--show-toplevel', directory=source)).resolve() != source:
        raise ValueError('Source must be a repository root.')
    if urlsplit(git('remote', 'get-url', 'origin', directory=source)).hostname != 'github.com':
        raise ValueError('Canonical GitHub source required.')
    clean_repository(source)
    clean_repository(repository)
    source_commit = git('rev-parse', 'HEAD', directory=source)
    static_directory = hosting.get('static', {}).get('directory')
    if static_directory != 'dist':
        raise ValueError('This preparation helper supports the game static dist build only.')
    archive = archive.absolute()
    if archive.is_symlink() or archive.resolve().is_relative_to(source) or archive.resolve().is_relative_to(repository):
        raise ValueError('Archive must be outside both checkouts and not a symlink.')
    if not message.strip():
        raise ValueError('Hosting commit message required.')
    run(['npm', 'run', 'build'], source)
    run(['npm', 'run', 'check:static'], source)
    clean_repository(source)
    if git('rev-parse', 'HEAD', directory=source) != source_commit:
        raise ValueError('Canonical HEAD changed during the build.')
    clean_repository(repository)
    build = safe_path(source, static_directory)
    if not (build / 'index.html').is_file():
        raise ValueError('Built index.html missing.')
    build_files = [path for path in build.rglob('*') if path.is_file()]
    for path in build.rglob('*'):
        safe_path(source, str(path.relative_to(source)))
    excluded = ('.scratch/', '.github/', '.openai/', '.git/')
    files = {file for file in git('ls-files', '-z', directory=source).split('\0') if file and not file.startswith(excluded)}
    for file in files:
        if not safe_path(source, file).is_file():
            raise ValueError('Source must contain ordinary tracked files.')
        safe_path(repository, file)
    destination_build = safe_path(repository, static_directory)
    if destination_build.exists() and not destination_build.is_dir():
        raise ValueError('Destination build must be a directory.')
    for path in destination_build.rglob('*'):
        safe_path(repository, str(path.relative_to(repository)))
    for file in git('ls-files', '-z', directory=repository).split('\0'):
        if file and file not in files and not file.startswith('.openai/'):
            path = safe_path(repository, file)
            if path.is_file():
                path.unlink()
    for file in sorted(files):
        destination = repository / file
        destination.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(source / file, destination)
    if destination_build.exists():
        shutil.rmtree(destination_build)
    shutil.copytree(build, destination_build)
    clean_repository(source)
    if git('rev-parse', 'HEAD', directory=source) != source_commit:
        raise ValueError('Canonical HEAD changed during synchronization.')
    git('add', '-A', directory=repository)
    if git('status', '--porcelain', directory=repository):
        git('commit', '-m', message, directory=repository)
    archive.parent.mkdir(parents=True, exist_ok=True)
    with tarfile.open(archive, 'w:gz') as package:
        package.add(repository / '.openai/hosting.json', arcname='.openai/hosting.json')
        package.add(destination_build, arcname=static_directory)
    return {'source_commit': source_commit, 'commit_sha': git('rev-parse', 'HEAD', directory=repository), 'project_id': hosting['project_id'], 'archive': str(archive), 'build_files': len(build_files), 'pushed': False}


def read_credential():
    if not sys.stdin.isatty():
        raise ValueError('Credential input requires a terminal with echo disabled.')
    settings = termios.tcgetattr(sys.stdin.fileno())
    hidden = termios.tcgetattr(sys.stdin.fileno())
    hidden[3] &= ~termios.ECHO
    termios.tcsetattr(sys.stdin.fileno(), termios.TCSANOW, hidden)
    print('Ready for fresh Site credential JSON on stdin (input hidden).', flush=True)
    try:
        return json.loads(sys.stdin.readline())
    finally:
        termios.tcsetattr(sys.stdin.fileno(), termios.TCSANOW, settings)


def push_source(repository, project_id, credential):
    remote = urlsplit(credential['remote_url'])
    if (remote.scheme != 'https' or remote.hostname != 'git.chatgpt-team.site'
            or remote.username or remote.password or remote.query or remote.fragment
            or not remote.path.endswith('/' + project_id + '.git')):
        raise ValueError('Credential remote does not match this Site project.')
    branch = credential['branch']
    git('check-ref-format', 'refs/heads/' + branch, directory=repository)
    environment = {key: value for key, value in os.environ.items() if not key.startswith('GIT_CONFIG_')}
    environment['GIT_TERMINAL_PROMPT'] = '0'
    if credential.get('auth_mode') not in ('work_proxy', 'codex_auth'):
        token = credential['token']
        if not isinstance(token, str) or not token or '\n' in token or '\r' in token:
            raise ValueError('Invalid source credential.')
        environment.update({'GIT_CONFIG_COUNT': '1', 'GIT_CONFIG_KEY_0': 'http.extraHeader', 'GIT_CONFIG_VALUE_0': 'Authorization: Bearer ' + token})
    git('remote', 'set-url', 'origin', credential['remote_url'], directory=repository)
    git('push', credential['remote_url'], 'HEAD:refs/heads/' + branch, directory=repository, environment=environment)


def main():
    parser = argparse.ArgumentParser(description='Prepare, package and push the separate ExcelReloaded Site source without storing credentials.')
    parser.add_argument('--source', type=Path, help='Clean canonical GitHub checkout. Builds/audits, syncs tracked source and packages dist.')
    parser.add_argument('--archive', type=Path, help='Output tar.gz outside both checkouts; required with --source.')
    parser.add_argument('--message', default='Update ExcelReloaded Site source', help='Hosting commit message.')
    parser.add_argument('--prepare-only', action='store_true', help='Prepare reviewable source/archive without credential entry or network push.')
    arguments = parser.parse_args()
    if bool(arguments.source) != bool(arguments.archive) or (arguments.prepare_only and not arguments.source):
        parser.error('--source and --archive are required together; --prepare-only requires both.')
    repository, hosting = site_repository(Path.cwd().resolve())
    result = {'project_id': hosting['project_id'], 'commit_sha': git('rev-parse', 'HEAD', directory=repository), 'pushed': False}
    if arguments.source:
        result = prepare_source(arguments.source, repository, hosting, arguments.archive, arguments.message)
    if not arguments.prepare_only:
        push_source(repository, hosting['project_id'], read_credential())
        result['pushed'] = True
    print(json.dumps(result))


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError, subprocess.SubprocessError, tarfile.TarError):
        print('Site workflow failed. Check clean separate checkouts, build/audit results, archive path, fresh credential and source-push size. Credential details are suppressed.', file=sys.stderr)
        sys.exit(1)
