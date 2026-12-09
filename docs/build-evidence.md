# Build evidence and submission checklist

Competition: AWS Builder Center — **Amplify Your Ideas** (Dec 7 2026 – Jan 15 2027).
Category: **#workplace-efficiency**.

## Agent Toolkit + Amplify skill (required proof)

The app was built with the Amplify skill installed in the Agent Toolkit for AWS.

```
$ aws --version
aws-cli/2.43.5 Python/3.14.10 Darwin/23.6.0 exe/x86_64

$ aws agent-toolkit add-skill --skill-name aws-amplify --agent pi
  Installed aws-amplify (v3) to Pi — ~/.pi/agent/skills.

$ aws agent-toolkit list-installed-skills
{
    "skills": [
        {
            "agent": "Pi",
            "name": "aws-amplify",
            "path": "~/.pi/agent/skills/aws-amplify/SKILL.md"
        }
    ]
}

$ aws amplifygen3 app list
No apps found in this account and region.

$ aws amplifygen3 create --name because
✓ App 'because' created successfully.

$ aws amplifygen3 deploy
✓ Deployment succeeded! (35s)
✓ https://preview-gt37--because.amplify.app answers 200 after 3s
```

Screenshots of the terminal session and the Amplify console deployment are kept with the
submission media, not in this repository.

## Requirements

| Requirement | Status |
| --- | --- |
| Amplify skill installed and used | Done — transcript above |
| Web app on Amplify, free tier, public URL | Done — production https://because.amplify.app, Basic plan |
| GitHub repo, public, OSI license, README | Done — MIT, https://github.com/detailyang/because |
| Demo video under 3 minutes, verbal competition mention, `#AWSAmplifyCompetition` first in description | Done — 1:34, https://youtu.be/LtD2cYoqMlc |
| Article ≥500 words on Builder Center (build, why it matters, aha, tip, lessons, cost, category, links) | Published — 508 words, https://builder.aws.com/post/3NEzYLjppNCQ6PZ8cKPctPCOQ9w_h |
| One category tag | #workplace-efficiency (applied to the project) |
| Original, unpublished app | Yes — new repository, new code |

## Backend

Amplify Gen 3 backend on both environments: managed Postgres, Better Auth email/password sign-in, and a
PostgREST-compatible data API. One migration creates `public.decisions` with grants, row-level security and
four owner-scoped policies plus an anonymous read policy for rows that carry a share slug.

Verified against the preview deployment:

```
$ node scripts/check-rls.mjs
{ own: 1, other: 0, anon: 0 } OK
```

The two probe users and their row were deleted afterwards.

## Submission

| Artifact | URL |
| --- | --- |
| Project | https://builder.aws.com/project/3NEvYSMod45gEI7uMtPQu2HS1fc |
| Article | https://builder.aws.com/post/3NEzYLjppNCQ6PZ8cKPctPCOQ9w_h |
| Live app | https://because.amplify.app |
| Code | https://github.com/detailyang/because |
| Video | https://youtu.be/LtD2cYoqMlc |

## Open work

1. Public share pages (`slug`) are allowed by the policy but have no UI yet.
2. Connect the GitHub repository so `main` deploys production automatically.
3. Optional: link the article and project from the video description.
