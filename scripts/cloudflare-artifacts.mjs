import assert from 'node:assert/strict';

export async function previousReleaseArtifact(artifacts, acceptedRunId, wasPublished) {
  if (acceptedRunId) assert.match(acceptedRunId, /^\d+$/, 'Accepted run must be a numeric Check run ID');
  const releases = artifacts.filter(artifact => artifact.name.startsWith('cloudflare-static-') && !artifact.expired)
    .sort((a, b) => b.created_at.localeCompare(a.created_at));
  if (acceptedRunId) {
    const pinned = releases.find(artifact => String(artifact.workflow_run?.id) === acceptedRunId);
    assert.ok(pinned, 'Pinned accepted artifact expired or is missing; recreate it or clear CF_ACCEPTED_RUN_ID before publishing');
    assert.ok(await wasPublished(pinned.workflow_run.id), 'Pinned run was not successfully published');
    return pinned.id;
  }
  for (const artifact of releases) {
    if (artifact.workflow_run?.id && await wasPublished(artifact.workflow_run.id)) return artifact.id;
  }
  return null;
}
