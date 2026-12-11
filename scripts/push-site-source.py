import argparse
import json
import os
from pathlib import Path
import subprocess
import sys
import termios
from urllib.parse import urlsplit


def git(*arguments, environment=None):
    result = subprocess.run(
        ['git', *arguments], env=environment, capture_output=True, text=True,
        check=False,
    )
    if result.returncode:
        raise ValueError('Git operation failed; exit code ' + str(result.returncode))
    return result.stdout.strip()


def main():
    parser = argparse.ArgumentParser(
        description='Push a separate Site source checkout using fresh credential JSON on hidden terminal stdin.',
        epilog='Run inside the hosting checkout with .openai/hosting.json. Input requires token, remote_url and branch. Never run in the canonical GitHub checkout.',
    )
    parser.parse_args()
    repository = Path(git('rev-parse', '--show-toplevel')).resolve()
    manifest = repository / '.openai' / 'hosting.json'
    if Path.cwd().resolve() != repository or not manifest.is_file():
        raise ValueError('Run at the root of a separate Site hosting checkout.')
    project_id = json.loads(manifest.read_text())['project_id']
    origin = git('remote', 'get-url', 'origin')
    if urlsplit(origin).hostname != 'git.chatgpt-team.site':
        raise ValueError('Existing origin must be the Site source host; canonical GitHub origins are refused.')
    if not sys.stdin.isatty():
        raise ValueError('Credential input requires a terminal with echo disabled.')
    settings = termios.tcgetattr(sys.stdin.fileno())
    hidden = termios.tcgetattr(sys.stdin.fileno())
    hidden[3] &= ~termios.ECHO
    termios.tcsetattr(sys.stdin.fileno(), termios.TCSANOW, hidden)
    print('Ready for fresh Site credential JSON on stdin (input hidden).', flush=True)
    try:
        credential = json.loads(sys.stdin.readline())
    finally:
        termios.tcsetattr(sys.stdin.fileno(), termios.TCSANOW, settings)
    remote = urlsplit(credential['remote_url'])
    if (remote.scheme != 'https' or remote.hostname != 'git.chatgpt-team.site'
            or remote.username or remote.password or remote.query or remote.fragment
            or not remote.path.endswith('/' + project_id + '.git')):
        raise ValueError('Credential remote does not match this Site project.')
    branch = credential['branch']
    git('check-ref-format', 'refs/heads/' + branch)
    token = credential['token']
    if not isinstance(token, str) or not token or '\n' in token or '\r' in token:
        raise ValueError('Invalid source credential.')
    environment = {key: value for key, value in os.environ.items() if not key.startswith('GIT_CONFIG_')}
    environment.update({
        'GIT_TERMINAL_PROMPT': '0',
        'GIT_CONFIG_COUNT': '1',
        'GIT_CONFIG_KEY_0': 'http.extraHeader',
        'GIT_CONFIG_VALUE_0': 'Authorization: Bearer ' + token,
    })
    git('remote', 'set-url', 'origin', credential['remote_url'])
    git('push', '-u', 'origin', 'HEAD:refs/heads/' + branch, environment=environment)
    print(json.dumps({'commit_sha': git('rev-parse', 'HEAD'), 'project_id': project_id}))


if __name__ == '__main__':
    try:
        main()
    except (ValueError, KeyError, TypeError, OSError):
        print('Site push failed. Check the separate hosting checkout, fresh credential and source-push size; credential details are suppressed.', file=sys.stderr)
        sys.exit(1)
