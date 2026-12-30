# IpBlocked

> YouTube is blocking requests from your IP.

The library's message goes on to list the usual causes: too many requests from the IP, or requests coming from a cloud provider IP (AWS, Google Cloud Platform, Azure and similar).

Raised by `youtube-transcript-api` (1.2.6 read) as `IpBlocked`, a subclass of `RequestBlocked`.

**Status:** Reproduced on 2026-12-31

## What it means

YouTube refused to serve this IP address. The video itself may be perfectly fine and fetchable from another network.

## What triggers it

YouTube answers with HTTP 429, or the page it returns contains a reCAPTCHA form (`class="g-recaptcha"`). (read from the library source)

## A common cause

Calling `translate()`. YouTube often answers requests for machine-translated captions with HTTP 429, and the library reports every 429 as `IpBlocked`, even when the original captions still download from the same connection.

The [library's maintainer describes it](https://github.com/jdepoix/youtube-transcript-api/issues/572#issuecomment-3877896334) as bot protection on the translated transcripts that proxies cannot easily work around, and says that waiting 30 to 60 seconds before the translated request helps sometimes, not always.

To tell the two cases apart, fetch the original first:

```python
from youtube_transcript_api import IpBlocked, YouTubeTranscriptApi

track = YouTubeTranscriptApi().list("arj7oStGLkU").find_transcript(["en"])
original = track.fetch()  # IpBlocked here: the network is blocked

try:
    translated = track.translate("es").fetch()
except IpBlocked:
    translated = None  # only the translation was refused
```

## Reproduce

No fixed video reproduces it. It depends on the network the request comes from: send enough requests from one IP, or run from a datacenter IP.

## What to do

- If only `translate()` fails, keep the original captions and translate the text with another tool. Changing network may not help.
- Stop and wait. How long a block lasts varies. On one home IP it lifted after roughly 25 minutes (2026-10-17) and came back soon after requests resumed at about ten a minute. On the same IP a later block, after 32 caption requests at once, lasted between 23.5 and 26 hours (2026-12-29 to 12-31). [Another project](https://github.com/niftymonkey/brief/issues/148) saw about 11 minutes, and [one that downloads subtitles with yt-dlp](https://github.com/ulyss-1/simple_video_summariser/issues/416) saw days. Back off, check with a single request now and then, and slow down instead of retrying in a loop.
- Run the code from a different network, for example a home or office connection instead of a cloud server.
- Send the requests through a proxy provider. The library supports proxy configuration.
- With `WebshareProxyConfig`, also catch `requests.exceptions.RetryError`: a block then arrives as that error, not as IpBlocked (see "Errors your except clause can miss" in the README).
- Cache what you already fetched and fetch each video once.
- Use a hosted transcript service so the blocked IP is not yours (see the list in the README).

## In other tools

| Tool | What it prints | Observed |
|---|---|---|
| yt-dlp | Bot checks surface as `Sign in to confirm you're not a bot` (HTTP 429 and sign-in walls are reported differently from the library). | not verified here |
| yt-dlp | `Unable to download video subtitles for 'es': HTTP Error 429: Too Many Requests` for machine-translated captions. The original automatic track (`--sub-langs en-orig`) downloaded from the same connection. See [yt-dlp issue 13831](https://github.com/yt-dlp/yt-dlp/issues/13831#issuecomment-3712613129). | 2026-12-24, home network, India |

## Related

- [RequestBlocked](requestblocked.md)
- [YouTubeRequestFailed](youtuberequestfailed.md)
- [NotTranslatable](nottranslatable.md)

## Verification history

| Date | Environment | Library | Result | What was observed |
|---|---|---|---|---|
| 2026-12-31 | home network, India (residential) | 1.2.6 | Reproduced | How long a block lasted. Last good request 2026-12-29 22:54 IST, refused at 23:18 after 32 caption requests at once. One request every two to six hours after that: refused 10 times (9 IpBlocked, 1 RequestBlocked), last at 2026-12-30 22:46, and working again at 2026-12-31 00:45. |
| 2026-12-29 | home network, India (residential) | 1.2.6 | Reproduced | translate().fetch() raised IpBlocked 8 times out of 8 on seven videos (es, de, fr, hi, pt, ja), with manual and with automatic captions, while the original captions downloaded 9 times out of 9 in alternating requests. Asking for the translation first made no difference. An eighth video (jNQXAC9IVRw) raised NotTranslatable. |
| 2026-12-24 | home network, India (residential) | 1.2.6 | Reproduced | translate("es").fetch() raised IpBlocked 6 times out of 6 on two videos (gQmPD4I62rU, arj7oStGLkU), while the original captions downloaded before and after. One more try after a 60 second wait also failed. After about 30 caption requests in 45 minutes the original captions raised IpBlocked too. |
| 2026-12-21 | GitHub Actions runner (ubuntu-latest, hosted cloud IP) | 1.2.6 | Reproduced | raised while trying the TranscriptsDisabled repro |
| 2026-10-17 | home network, India (residential) | 1.2.4 | Reproduced | IpBlocked raised for two videos after many test requests from the same IP that day. yt-dlp fetched subtitles from that IP a few minutes later, and the library worked again after roughly 25 minutes. |

---

Maintained by the team behind [GetYouTubeTranscript](https://getyoutubetranscript.com), a hosted transcript API. This page is about the tool in general. If something here is wrong or out of date, open an issue or a pull request and we will correct it.
