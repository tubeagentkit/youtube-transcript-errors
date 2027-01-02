# YouTube transcript errors explained

What each error from a YouTube transcript library means, what triggers it, how to reproduce it, and what to do about it. Each page is named after the exact error string, so you can search for it.

Covered so far: every error class in [youtube-transcript-api](https://github.com/jdepoix/youtube-transcript-api) 1.2.6 (17 concrete error classes: 14 that can be raised and 3 legacy cookie classes that never are, plus two base classes). What yt-dlp prints is added where it was observed, and the npm package youtube-transcript has [its own section](#javascript-youtube-transcript-on-npm), as do [pytube's HTTP Error 400](#pytube-http-error-400-bad-request) and two messages from yt-dlp: [the JavaScript runtime warning](#yt-dlp-no-supported-javascript-runtime-could-be-found) and ["The page needs to be reloaded"](#yt-dlp-the-page-needs-to-be-reloaded). Other tools are welcome by pull request.

## Errors

<!-- errors-table:start -->
| Error | Base class | Status | Page |
|---|---|---|---|
| `IpBlocked` | `RequestBlocked` | Reproduced on 2026-12-31 | [IpBlocked](errors/ipblocked.md) |
| `RequestBlocked` | `CouldNotRetrieveTranscript` | Reproduced on 2026-12-14 | [RequestBlocked](errors/requestblocked.md) |
| `TranscriptsDisabled` | `CouldNotRetrieveTranscript` | Reproduced on 2026-12-29 | [TranscriptsDisabled](errors/transcriptsdisabled.md) |
| `NoTranscriptFound` | `CouldNotRetrieveTranscript` | Reproduced on 2026-12-29 | [NoTranscriptFound](errors/notranscriptfound.md) |
| `NotTranslatable` | `CouldNotRetrieveTranscript` | Reproduced on 2026-12-29 | [NotTranslatable](errors/nottranslatable.md) |
| `TranslationLanguageNotAvailable` | `CouldNotRetrieveTranscript` | Reproduced on 2026-12-29 | [TranslationLanguageNotAvailable](errors/translationlanguagenotavailable.md) |
| `AgeRestricted` | `CouldNotRetrieveTranscript` | Reproduced on 2026-12-29 | [AgeRestricted](errors/agerestricted.md) |
| `PoTokenRequired` | `CouldNotRetrieveTranscript` | Not reproduced yet | [PoTokenRequired](errors/potokenrequired.md) |
| `VideoUnavailable` | `CouldNotRetrieveTranscript` | Reproduced on 2026-12-29 | [VideoUnavailable](errors/videounavailable.md) |
| `InvalidVideoId` | `CouldNotRetrieveTranscript` | Reproduced on 2026-12-29 | [InvalidVideoId](errors/invalidvideoid.md) |
| `VideoUnplayable` | `CouldNotRetrieveTranscript` | Reproduced on 2026-12-29 | [VideoUnplayable](errors/videounplayable.md) |
| `YouTubeRequestFailed` | `CouldNotRetrieveTranscript` | Reproduced on 2026-12-28 | [YouTubeRequestFailed](errors/youtuberequestfailed.md) |
| `YouTubeDataUnparsable` | `CouldNotRetrieveTranscript` | Not reproduced yet | [YouTubeDataUnparsable](errors/youtubedataunparsable.md) |
| `FailedToCreateConsentCookie` | `CouldNotRetrieveTranscript` | Not reproduced yet | [FailedToCreateConsentCookie](errors/failedtocreateconsentcookie.md) |
| `CookieError` | `YouTubeTranscriptApiException` | Cannot be triggered in this version (never raised in the source) | [CookieError](errors/cookieerror.md) |
| `CookieInvalid` | `CookieError` | Cannot be triggered in this version (never raised in the source) | [CookieInvalid](errors/cookieinvalid.md) |
| `CookiePathInvalid` | `CookieError` | Cannot be triggered in this version (never raised in the source) | [CookiePathInvalid](errors/cookiepathinvalid.md) |
<!-- errors-table:end -->

"Status" says whether the repro still produces that error, and when it was last checked. A repro that depends on one video can stop working when the video changes, which is why every claim carries a date. Details on each page, under "Verification history".

## When YouTube blocks your requests

The most common failures (`IpBlocked`, `RequestBlocked`) say something about the network the request came from, not about the video. One exception: if only `translate()` fails, YouTube is refusing the translated captions, see [IpBlocked](errors/ipblocked.md). In rough order of effort:

1. Wait and retry later with a back-off instead of a tight loop. How long a block lasts varies: on one home IP we saw one block lift after roughly 25 minutes and another after about a day. The first returned soon after requests resumed at about ten a minute, so slow down well below that.
2. Run from a different network. A home or office connection is treated differently from a cloud server.
3. Send requests through a proxy provider. [youtube-transcript-api supports proxy configuration](https://github.com/jdepoix/youtube-transcript-api#working-around-ip-bans-requestblocked-or-ipblocked-exception).
4. Cache what you fetch and fetch each video once.
5. If the video has no captions at all, transcribe the audio with a speech-to-text tool instead.
6. Use a hosted transcript service, so the blocked IP is not yours. Several exist, for example Supadata, TranscriptAPI, youtube-transcript.io and GetYouTubeTranscript (run by the maintainers of this repository).
7. YouTube's official Data API has a captions endpoint, but it needs OAuth with the `youtube.force-ssl` scope, and in practice works for captions on videos the authorised account can edit.

### Why does it work on my computer but not on AWS Lambda, Render or Vercel?

Usually because of the address your code runs from, not the code. The youtube-transcript-api documentation says YouTube blocks most IP addresses known to belong to cloud providers, and these hosts send requests from cloud addresses. In a [54-video benchmark](https://getyoutubetranscript.com/blog/youtube-transcript-benchmark-home-vs-cloud) (October 2026, one home connection and one GitHub-hosted runner):

| Tool | Home connection, 44 videos with captions | Cloud server |
|---|---|---|
| youtube-transcript-api | 44 | `RequestBlocked` on each of the first 5 attempts, then stopped |
| yt-dlp | 39 | "Sign in to confirm you're not a bot" check on each of the first 5 attempts, then stopped |

The block is on the address, so changing your code does not lift it. Options 2, 3 and 6 above work around it.

## Errors your except clause can miss

`except YouTubeTranscriptApiException` does not catch everything once a proxy is involved. Checked on 2026-12-30 with youtube-transcript-api 1.2.6:

| Situation | What you get | Caught by `YouTubeTranscriptApiException` |
|---|---|---|
| Blocked (HTTP 429), no proxy or `GenericProxyConfig` | `IpBlocked` | Yes |
| Blocked (HTTP 429), `WebshareProxyConfig` | `requests.exceptions.RetryError`: `too many 429 error responses`, after 11 requests | **No** ([issue 647](https://github.com/jdepoix/youtube-transcript-api/issues/647)) |
| The proxy is down or refuses the connection | `requests.exceptions.ProxyError` | **No** |
| `HTTPS_PROXY` is set on the machine | No error: requests go through that proxy, not the one you configured | Nothing to catch ([issue 646](https://github.com/jdepoix/youtube-transcript-api/issues/646)) |

So catch the `requests` errors too, and keep "blocked" apart from "this video has no transcript":

```python
from requests.exceptions import ProxyError, RetryError
from youtube_transcript_api import RequestBlocked, YouTubeTranscriptApiException

try:
    transcript = ytt_api.fetch(video_id)
except (RequestBlocked, RetryError):
    ...  # YouTube refused this address (IpBlocked is a RequestBlocked). Retry later, not in a loop.
except ProxyError:
    ...  # The proxy failed. This says nothing about the video.
except YouTubeTranscriptApiException:
    ...  # Something else, often the video itself: no captions, removed, private, age-restricted.
```

`WebshareProxyConfig(..., retries_when_blocked=0)` brings `IpBlocked` back, but turns the retries off.

If your configured proxy seems to be ignored, look for `HTTPS_PROXY` in the environment. Unset it, or pass a session that does not read the environment (it then also ignores `NO_PROXY`, `.netrc` and `REQUESTS_CA_BUNDLE`):

```python
import requests
from youtube_transcript_api import YouTubeTranscriptApi

session = requests.Session()
session.trust_env = False
ytt_api = YouTubeTranscriptApi(proxy_config=proxy_config, http_client=session)
```

`python verify/outside_errors.py` checks the points above and the section on older code without contacting YouTube.

### No error, but not the words that were said

`fetch(video_id)` asks for `en`. Many videos now carry automatic captions for YouTube's automatic dubs, so the call can succeed and return the text of an English dub. On the Korean video `D6RS99ah6Mg` the default call returned English automatic captions, and `languages=["ko"]` returned the Korean (checked on 2027-01-02 with 1.2.6).

This became common in July 2026. In a sample with one video per channel and month, about 48% of videos uploaded since then have automatic captions in two or more languages, against about 6% of those uploaded from January to May 2026 ([YouTube caption statistics](https://getyoutubetranscript.com/blog/youtube-captions-by-the-numbers), on the maintainers' blog).

The library does not say which automatic track is the original. So when there is more than one, name the spoken language yourself:

```python
from youtube_transcript_api import YouTubeTranscriptApi

ytt_api = YouTubeTranscriptApi()
automatic = [t.language_code for t in ytt_api.list(video_id) if t.is_generated]
if len(automatic) > 1:
    print("Probably dubbed, automatic captions in:", automatic)
transcript = ytt_api.fetch(video_id, languages=["ko"])  # the language spoken in the video
```

### No error, but words or punctuation are missing

You may have the automatic captions of a video whose creator also wrote their own. `fetch(video_id)` asks for exactly `en`. Captions the creator saved as `en-US`, `en-GB` or `en-IN` do not match, so an automatic `en` track is returned instead. The library does this on purpose and [leaves the choice between regions to you](https://github.com/jdepoix/youtube-transcript-api/issues/283).

Checked on 2027-01-02 with 1.2.6:

| Video | `fetch(video_id)` | The creator's captions |
|---|---|---|
| `H1bGw3pLH0U` | `en`, automatic, 19 words | `en-IN`, 539 words |
| `70ix8wAvM8A` | `en`, automatic, 3,688 words | `en-GB`, 3,503 words |

In a sample of 1,990 videos with English captions by the creator, 122 (6%) had them only under a region code, next to an automatic `en` track. This takes the creator's captions when there are any:

```python
from youtube_transcript_api import YouTubeTranscriptApi

tracks = YouTubeTranscriptApi().list(video_id)
english = [t for t in tracks if t.language_code.split("-")[0] == "en"]
english.sort(key=lambda t: t.is_generated)  # the creator's own captions first
transcript = english[0].fetch()  # IndexError: the video has no English captions
```

## Errors from code written for an older version

Version 1.2.0 removed `get_transcript()`, `get_transcripts()` and `list_transcripts()`. Many older tutorials and scripts still use them. Fixing the first error often leads to the next one. Checked on 2026-12-30 with youtube-transcript-api 1.2.6:

| Error | Old code | Now |
|---|---|---|
| `AttributeError: type object 'YouTubeTranscriptApi' has no attribute 'get_transcript'` | `YouTubeTranscriptApi.get_transcript(video_id)` | `YouTubeTranscriptApi().fetch(video_id)` |
| `AttributeError: type object 'YouTubeTranscriptApi' has no attribute 'list_transcripts'` | `YouTubeTranscriptApi.list_transcripts(video_id)` | `YouTubeTranscriptApi().list(video_id)` |
| `TypeError: YouTubeTranscriptApi.fetch() missing 1 required positional argument: 'video_id'` | `YouTubeTranscriptApi.fetch(video_id)` | Add the brackets: `YouTubeTranscriptApi().fetch(video_id)` |
| `TypeError: 'FetchedTranscriptSnippet' object is not subscriptable` | `snippet["text"]` | `snippet.text` (also `.start` and `.duration`) |
| `TypeError: Object of type FetchedTranscript is not JSON serializable` | `json.dumps(transcript)` | `json.dumps(transcript.to_raw_data())` |
| `AttributeError: 'dict' object has no attribute 'start'` | `SRTFormatter().format_transcript(transcript.to_raw_data())` | Pass the transcript itself: `SRTFormatter().format_transcript(transcript)` |

The smallest change that keeps the rest of an old script working, because `to_raw_data()` returns the old list of dictionaries:

```python
from youtube_transcript_api import YouTubeTranscriptApi

# before: transcript = YouTubeTranscriptApi.get_transcript(video_id, languages=["de", "en"])
transcript = YouTubeTranscriptApi().fetch(video_id, languages=["de", "en"]).to_raw_data()
```

Versions 1.0.0 to 1.1.1 still have the old methods and print a `DeprecationWarning`. Staying on an old version is not a fix: YouTube changes, and only the current version is updated for it.

## JavaScript: youtube-transcript on npm

In [youtube-transcript](https://www.npmjs.com/package/youtube-transcript) 1.3.1 a block by YouTube can look like a problem with the video. Every message starts with `[YoutubeTranscript] 🚨`. Read from the source and reproduced with simulated answers on 2026-12-30:

| Message | Error class | What can cause it |
|---|---|---|
| `Transcript is disabled on this video` | `YoutubeTranscriptDisabledError` | The video has no captions, **or YouTube sent its "confirm you're not a bot" page** |
| `The video is no longer available` | `YoutubeTranscriptVideoUnavailableError` | The video is gone, **or YouTube answered HTTP 429** without a captcha form |
| `No transcripts are available for this video` | `YoutubeTranscriptNotAvailableError` | The caption file could not be downloaded, **for example because of HTTP 429** |
| `YouTube is receiving too many requests from this IP and now requires solving a captcha to continue` | `YoutubeTranscriptTooManyRequestError` | YouTube sent a captcha page: always a block |
| `No transcripts are available in en this video (...). Available languages: de` | `YoutubeTranscriptNotAvailableLanguageError` | The video has captions, but not in the language you asked for |
| `Impossible to retrieve Youtube video ID.` | `YoutubeTranscriptError` | The link is not in a form the package knows, **for example a Shorts or live link**. Nothing was sent to YouTube |
| No error, but an empty array `[]` | none | YouTube sent an empty caption file. Treat it as a failure |

So open the video in a browser before you record it as "no captions". If captions show there, your server is blocked, and the steps under [When YouTube blocks your requests](#when-youtube-blocks-your-requests) apply.

**Shorts and live links:** version 1.3.1 reads the ID from `watch`, `youtu.be`, `embed` and `/v/` links only ([open report](https://github.com/Kakulukian/youtube-transcript/issues/53), [proposed fix](https://github.com/Kakulukian/youtube-transcript/pull/26)). Pass the ID yourself:

```js
const videoId = url.match(/\/(?:shorts|live)\/([\w-]{11})/)?.[1] ?? url;
const lines = await YoutubeTranscript.fetchTranscript(videoId);
```

youtube-transcript-plus 2.0.6 accepts Shorts links as they are.

**A package that tells the two apart:** [youtube-transcript-plus](https://github.com/ericmmartin/youtube-transcript-plus) 2.0.6 (24 December 2026) reports the "not a bot" page and HTTP 429 as `YoutubeTranscriptTooManyRequestError`, keeps `YoutubeTranscriptDisabledError` for videos without captions, and raises an error for an empty caption file. We checked the same cases with simulated answers. The "not a bot" part is [our pull request](https://github.com/ericmmartin/youtube-transcript-plus/pull/61). It still sends requests from your own address, so it can be blocked just the same.

**Timestamps can change unit.** `offset` and `duration` are in milliseconds when YouTube sends captions in its newer format (`<p t="1500" d="2000">`), and in seconds when it sends the older one (`<text start="1.5" dur="2">`). The package does not say which one you got, and 1.2.1 always gave seconds, so an upgrade can change your numbers. We [reported it with a test and a workaround](https://github.com/Kakulukian/youtube-transcript/issues/56).

`node verify/youtube-transcript-npm.mjs` checks all of this without contacting YouTube. How to fix each case and keep the package: [youtube-transcript not working](https://getyoutubetranscript.com/blog/youtube-transcript-npm-not-working).

## pytube: HTTP Error 400: Bad Request

Most likely an old version. Run on 2027-01-01 from a home connection in India, same video, same code (`title`, `captions`, `generate_srt_captions()`):

| pytube | Released | Result |
|---|---|---|
| 15.0.0 | 2023-05-07 | `urllib.error.HTTPError: HTTP Error 400: Bad Request`, already for `title` |
| 15.1.0 | 2026-12-21 | Works |
| 17.1.0 | 2026-12-27 | Works |

pytube had no release between those first two dates, so older answers that say upgrading does not help were right when they were written. Now it does:

```bash
python -m pip install --upgrade pytube
python -m pip show pytube   # 15.1.0 or newer
```

What pip installs depends on your Python: 17.1.0 on 3.11 and later, 15.1.0 on 3.10, and **still 15.0.0 on 3.9 and older**. There, upgrade Python or use [pytubefix](https://github.com/JuanBindez/pytubefix) (Python 3.7 and later; 11.5.0 read the same video).

**An empty caption list is a different problem.** When YouTube blocks your network, pytube 17.1.0 returns no captions instead of raising an error. Call `video.check_availability()` to see the reason, then see [When YouTube blocks your requests](#when-youtube-blocks-your-requests).

## yt-dlp: No supported JavaScript runtime could be found

The full line starts with `WARNING: [youtube] No supported JavaScript runtime could be found. Only deno is enabled by default`. It is a warning, not an error, and **for subtitles alone we did not need the runtime**.

Run on 2027-01-01 with yt-dlp 2026.12.12 from a home connection: the English subtitles of three videos, once with Deno and once with `--no-js-runtimes`, in swapped order. Both ways saved all six files, and each pair was identical.

```bash
yt-dlp --no-js-runtimes --skip-download --write-subs --write-auto-subs --sub-langs "en-orig,en" -i "https://www.youtube.com/watch?v=VIDEO_ID"
```

To download the video itself, install a runtime: the same warning says some formats may be missing. yt-dlp's own page is [EJS](https://github.com/yt-dlp/yt-dlp/wiki/EJS).

## yt-dlp: The page needs to be reloaded

The full line is `ERROR: [youtube] VIDEO_ID: The page needs to be reloaded.` It stops everything for that video, subtitles included. **Update yt-dlp to 2026.12.06 or newer.** We have not seen this error ourselves; the table comes from yt-dlp's changelog and pull requests, read on 2027-01-01.

| Version | What changed |
|---|---|
| 2026.08.19 | Still failing in December, on some networks and not on others ([a report with both results](https://github.com/Panniantong/Agent-Reach/issues/1051)) |
| 2026.10.21 | First fix: a different default client ([#17805](https://github.com/yt-dlp/yt-dlp/pull/17805)) |
| 2026.12.06 | "Properly fixes" the main report, in the maintainer's words ([#18135](https://github.com/yt-dlp/yt-dlp/pull/18135)) |

- **Updated, and still there?** Many programs bring their own copy of yt-dlp, so updating yours changes nothing for them. Inside the program's Python environment, `python -m pip show yt-dlp` tells you which version it uses.
- **Passing cookies?** Try the same public video without `--cookies` or `--cookies-from-browser`. yt-dlp's maintainers tied the [March 2026 wave](https://github.com/yt-dlp/yt-dlp/issues/16212) to logged-in cookies and "made for kids" videos.

## How the repros are verified

`verify/verify.py` runs the automated repros one at a time, pausing between requests, and stops at the first IP block instead of retrying. It records the date, the network ("home network, India", "GitHub Actions runner") and the library version in `data/status.json`. A GitHub Actions workflow runs it weekly. The status in the table above is the latest run in which YouTube answered normally. Results from a cloud runner are often blocked; that is a result too, and it is recorded as such, not hidden.

Pages and this table are generated from `data/errors.yaml` and `data/status.json` by `python scripts/build.py`. Edit those two files, not the generated pages. A check on every pull request fails if the pages are out of sync.

## Contributing

Corrections are welcome, including from the maintainers of any tool mentioned. See [CONTRIBUTING.md](CONTRIBUTING.md). Facts need a source: a line of the tool's source, an output you captured (with date and network), or a link.

A shorter, guide-style version with a retry table and an error-handling snippet is on the maintainers' blog: [YouTube Transcript Errors Explained](https://getyoutubetranscript.com/blog/youtube-transcript-api-errors-explained). This repository stays the full reference.

## Who maintains this

The team behind [GetYouTubeTranscript](https://getyoutubetranscript.com), a hosted transcript API, which is one of the options listed above. This repository describes the tools in general and takes pull requests from anyone. MIT licensed.
