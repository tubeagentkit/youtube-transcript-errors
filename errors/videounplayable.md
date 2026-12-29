# VideoUnplayable

> The video is unplayable for the following reason: {reason}

YouTube's own reason text follows, with extra detail when YouTube provides it.

Raised by `youtube-transcript-api` (1.2.6 read) as `VideoUnplayable`, a subclass of `CouldNotRetrieveTranscript`.

**Status:** Reproduced on 2026-12-29

## What it means

YouTube will not play the video to this client. Live streams that are not archived and premieres that have not started are common cases.

## What triggers it

YouTube's playability status is neither OK nor one of the cases handled by the more specific errors above. (read from the library source)

## Reproduce

Video ID: `jfKfPfyJRdk`

```python
from youtube_transcript_api import YouTubeTranscriptApi
YouTubeTranscriptApi().fetch("jfKfPfyJRdk")
```

Note: That ID is a 24/7 live stream. It can go offline or change, so this repro may stop working.

## What to do

- Read the reason text in the error; it is YouTube's wording.
- For a live stream, wait until it ends and the recording is processed.

## In other tools

Nothing recorded yet. If you know what another tool prints for this situation, please add it with a source.

## Related

- [VideoUnavailable](videounavailable.md)
- [AgeRestricted](agerestricted.md)

## Verification history

| Date | Environment | Library | Result | What was observed |
|---|---|---|---|---|
| 2026-12-29 | home network, India (residential) | 1.2.6 | Reproduced | VideoUnplayable raised |
| 2026-12-28 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.6 | Inconclusive (request blocked or refused) | YouTubeRequestFailed raised instead |
| 2026-12-21 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.6 | Inconclusive (request blocked or refused) | not attempted, IpBlocked was raised earlier in this run |
| 2026-12-14 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.6 | Inconclusive (request blocked or refused) | not attempted, RequestBlocked was raised earlier in this run |
| 2026-12-07 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.6 | Inconclusive (request blocked or refused) | not attempted, RequestBlocked was raised earlier in this run |
| 2026-11-30 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.5 | Inconclusive (request blocked or refused) | YouTubeRequestFailed raised instead |
| 2026-11-23 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.5 | Inconclusive (request blocked or refused) | not attempted, RequestBlocked was raised earlier in this run |
| 2026-11-16 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.5 | Inconclusive (request blocked or refused) | not attempted, RequestBlocked was raised earlier in this run |
| 2026-11-09 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.5 | Inconclusive (request blocked or refused) | not attempted, RequestBlocked was raised earlier in this run |
| 2026-11-02 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.4 | Inconclusive (request blocked or refused) | not attempted, RequestBlocked was raised earlier in this run |
| 2026-10-26 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.4 | Inconclusive (request blocked or refused) | not attempted, RequestBlocked was raised earlier in this run |
| 2026-10-19 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.4 | Inconclusive (request blocked or refused) | not attempted, RequestBlocked was raised earlier in this run |
| 2026-10-17 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.4 | Inconclusive (request blocked or refused) | not attempted, RequestBlocked was raised earlier in this run |
| 2026-10-17 | home network, India (residential) | 1.2.4 | Reproduced | VideoUnplayable raised |
| 2026-10-17 | home network, India (residential) | 1.2.4 | Reproduced | VideoUnplayable raised for live stream jfKfPfyJRdk (reason text not recorded). |

---

Maintained by the team behind [GetYouTubeTranscript](https://getyoutubetranscript.com), a hosted transcript API. This page is about the tool in general. If something here is wrong or out of date, open an issue or a pull request and we will correct it.
