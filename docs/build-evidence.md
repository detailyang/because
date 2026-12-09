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
| Web app on Amplify, free tier, public URL | Done — preview environment, Basic plan |
| GitHub repo, public, OSI license, README | Done — MIT |
| Demo video under 3 minutes, verbal competition mention, `#AWSAmplifyCompetition` first in description | To record |
| Article ≥500 words on Builder Center (build, why it matters, aha, tip, lessons, cost, category, links) | Draft needed |
| One category tag | #workplace-efficiency |
| Original, unpublished app | Yes — new repository, new code |

## Open engineering work

1. Amplify Gen 3 backend: managed Postgres, Better Auth sign-in, Data API, row-level security per
   workspace; migrate the workspace store from `localStorage` to the Data API while keeping the
   demo workspace readable by anonymous visitors.
2. Production environment deploy (needs explicit approval) and a stable URL for judging.
3. Optional: connect the GitHub repository so `main` deploys production automatically.
4. Add screenshots to the README.
