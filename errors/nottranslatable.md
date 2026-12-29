# NotTranslatable

> The requested language is not translatable

Raised by `youtube-transcript-api` (1.2.6 read) as `NotTranslatable`, a subclass of `CouldNotRetrieveTranscript`.

**Status:** Reproduced on 2026-12-29

## What it means

That caption track does not offer machine translation.

## What triggers it

`translate()` was called on a transcript whose list of translation languages is empty. (read from the library source)

## Reproduce

Video ID: `jNQXAC9IVRw`

```python
from youtube_transcript_api import YouTubeTranscriptApi
track = YouTubeTranscriptApi().list("jNQXAC9IVRw").find_transcript(["en"])
track.translate("de")
```

## What to do

- If the language is available but the request raises `IpBlocked`, see [IpBlocked](ipblocked.md): YouTube often refuses translated captions.
- Check `transcript.is_translatable` before calling `translate()`.
- Fetch another track, or translate the text yourself.

## In other tools

Nothing recorded yet. If you know what another tool prints for this situation, please add it with a source.

## Related

- [TranslationLanguageNotAvailable](translationlanguagenotavailable.md)

## Verification history

| Date | Environment | Library | Result | What was observed |
|---|---|---|---|---|
| 2026-12-29 | home network, India (residential) | 1.2.6 | Reproduced | NotTranslatable raised |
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
| 2026-10-17 | home network, India (residential) | 1.2.4 | Reproduced | NotTranslatable raised |

---

Maintained by the team behind [GetYouTubeTranscript](https://getyoutubetranscript.com), a hosted transcript API. This page is about the tool in general. If something here is wrong or out of date, open an issue or a pull request and we will correct it.
