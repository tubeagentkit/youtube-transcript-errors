# YouTubeRequestFailed

> Request to YouTube failed: {reason}

Raised by `youtube-transcript-api` (1.2.6 read) as `YouTubeRequestFailed`, a subclass of `CouldNotRetrieveTranscript`.

**Status:** Reproduced on 2026-12-28

## What it means

A network or HTTP-level failure, for example 403, 5xx, or a proxy error.

## What triggers it

A request returned an HTTP error status other than 429 (429 is reported as IpBlocked). (read from the library source)

## Reproduce

Depends on the network and any proxy in between.

## What to do

- Read the status code in the reason. A 403 behaves like a block, a 5xx is usually temporary.
- If you use a proxy, test the proxy on its own first.

## In other tools

Nothing recorded yet. If you know what another tool prints for this situation, please add it with a source.

## Related

- [IpBlocked](ipblocked.md)
- [PoTokenRequired](potokenrequired.md)

## Verification history

| Date | Environment | Library | Result | What was observed |
|---|---|---|---|---|
| 2026-12-28 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.6 | Reproduced | raised on every repro in this run (HTTP status not recorded) |
| 2026-11-30 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.5 | Reproduced | raised on every repro in this run (HTTP status not recorded) |

---

Maintained by the team behind [GetYouTubeTranscript](https://getyoutubetranscript.com), a hosted transcript API. This page is about the tool in general. If something here is wrong or out of date, open an issue or a pull request and we will correct it.
