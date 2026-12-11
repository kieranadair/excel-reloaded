import json
from pathlib import Path
import tarfile
import tempfile
import unittest
from unittest.mock import patch
import importlib.util

spec = importlib.util.spec_from_file_location('site_source', Path(__file__).with_name('push-site-source.py'))
workflow = importlib.util.module_from_spec(spec)
spec.loader.exec_module(workflow)


class SiteSourceTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.source = self.root / 'source'
        self.site = self.root / 'site'
        for directory in [self.source, self.site]:
            directory.mkdir()
            workflow.git('init', directory=directory)
            workflow.git('config', 'user.name', 'Test', directory=directory)
            workflow.git('config', 'user.email', 'test@example.invalid', directory=directory)
            (directory / '.gitignore').write_text('dist/\n')
        workflow.git('remote', 'add', 'origin', 'https://github.com/example/game.git', directory=self.source)
        workflow.git('remote', 'add', 'origin', 'https://git.chatgpt-team.site/example/project.git', directory=self.site)
        (self.source / 'package.json').write_text(json.dumps({'scripts': {'build': 'node build.mjs', 'check:static': 'node audit.mjs'}}))
        (self.source / 'build.mjs').write_text("import fs from 'node:fs'; fs.mkdirSync('dist',{recursive:true}); fs.writeFileSync('dist/index.html','NEW BUILD');")
        (self.source / 'audit.mjs').write_text("import fs from 'node:fs'; if(fs.readFileSync('dist/index.html','utf8')!=='NEW BUILD') process.exit(1);")
        (self.source / '.scratch').mkdir()
        (self.source / '.scratch' / 'notes.txt').write_text('Do not publish')
        (self.site / '.openai').mkdir()
        self.hosting = {'project_id': 'project', 'static': {'directory': 'dist'}}
        (self.site / '.openai' / 'hosting.json').write_text(json.dumps(self.hosting))
        (self.site / 'stale.html').write_text('Old experiment')
        for directory in [self.source, self.site]:
            workflow.git('add', '-A', directory=directory)
            workflow.git('commit', '-m', 'fixture', directory=directory)

    def test_prepares_matching_source_and_archive_preserving_site_identity(self):
        archive = self.root / 'release.tar.gz'
        result = workflow.prepare_source(self.source, self.site, self.hosting, archive, 'Release fixture')
        self.assertEqual(result['source_commit'], workflow.git('rev-parse', 'HEAD', directory=self.source))
        self.assertEqual(result['commit_sha'], workflow.git('rev-parse', 'HEAD', directory=self.site))
        self.assertFalse(result['pushed'])
        self.assertFalse((self.site / 'stale.html').exists())
        self.assertFalse((self.site / '.scratch').exists())
        self.assertEqual(json.loads((self.site / '.openai' / 'hosting.json').read_text()), self.hosting)
        with tarfile.open(archive) as package:
            self.assertEqual(package.extractfile('dist/index.html').read(), b'NEW BUILD')
            self.assertEqual(json.load(package.extractfile('.openai/hosting.json')), self.hosting)
        workflow.clean_repository(self.site)

    def test_rejects_dirty_source_and_overlapping_checkouts_without_mutating_site(self):
        before = workflow.git('rev-parse', 'HEAD', directory=self.site)
        (self.source / 'uncommitted.txt').write_text('pending')
        with self.assertRaises(ValueError):
            workflow.prepare_source(self.source, self.site, self.hosting, self.root / 'release.tar.gz', 'Release')
        with self.assertRaises(ValueError):
            workflow.prepare_source(self.source, self.source, self.hosting, self.root / 'release.tar.gz', 'Release')
        self.assertEqual(workflow.git('rev-parse', 'HEAD', directory=self.site), before)

    def test_rejects_github_destination_and_symlink_paths(self):
        with self.assertRaises(ValueError):
            workflow.site_repository(self.source)
        (self.site / 'escape').symlink_to(self.source, target_is_directory=True)
        with self.assertRaises(ValueError):
            workflow.safe_path(self.site, 'escape/package.json')

    def test_rejects_wrong_site_credential_before_git_mutation(self):
        credential = {'remote_url': 'https://git.chatgpt-team.site/example/other.git', 'branch': 'main', 'token': 'secret-fixture'}
        with patch.object(workflow, 'git') as git:
            with self.assertRaises(ValueError):
                workflow.push_source(self.site, 'project', credential)
            git.assert_not_called()



    def test_push_uses_validated_url_instead_of_a_configured_push_url(self):
        workflow.git('config', 'remote.origin.pushurl', 'https://example.invalid/unexpected.git', directory=self.site)
        credential = {'remote_url': 'https://git.chatgpt-team.site/example/project.git', 'branch': 'main', 'token': 'secret-fixture'}
        with patch.object(workflow, 'git', return_value='') as git:
            workflow.push_source(self.site, 'project', credential)
            self.assertEqual(git.call_args.args, ('push', credential['remote_url'], 'HEAD:refs/heads/main'))
