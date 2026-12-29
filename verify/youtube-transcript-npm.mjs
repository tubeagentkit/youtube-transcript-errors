// Checks the README section "JavaScript: youtube-transcript on npm". Every YouTube answer is simulated: no request leaves this machine.
//
// Run:  npm install --no-save youtube-transcript && node verify/youtube-transcript-npm.mjs
// An assertion that fails means the package changed its behaviour: update the README.
import assert from 'node:assert/strict';
import { YoutubeTranscript } from 'youtube-transcript';

const ID = 'abcdefghijk';
const CAPTION_URL = 'https://www.youtube.com/api/timedtext?v=abcdefghijk';
const PLAYER_URL = 'https://www.youtube.com/youtubei/v1/player';

const page = (player) => `<script>var ytInitialPlayerResponse = ${JSON.stringify(player)};</script>`;
const withCaptions = (languageCode = 'en') => ({
    playabilityStatus: { status: 'OK' },
    captions: { playerCaptionsTracklistRenderer: { captionTracks: [{ baseUrl: CAPTION_URL, languageCode }] } },
});

/** Runs fetchTranscript against simulated answers: the player API refuses, so the package reads the video page. */
async function run({ watchPage, pageStatus = 200, captions = '', captionStatus = 200, lang }) {
    const fetch = async (url) => {
        const address = String(url);
        if (address.startsWith(PLAYER_URL)) return new Response('', { status: 403 });
        if (address.startsWith(CAPTION_URL)) return new Response(captions, { status: captionStatus });
        return new Response(watchPage, { status: pageStatus });
    };
    try {
        return { value: await YoutubeTranscript.fetchTranscript(ID, { fetch, lang }) };
    } catch (error) {
        return { error: error.constructor.name, message: error.message };
    }
}

const botCheck = { playabilityStatus: { status: 'LOGIN_REQUIRED', reason: 'Sign in to confirm you’re not a bot' } };
const noCaptions = { playabilityStatus: { status: 'OK' } };

const cases = [
    ['bot check page', { watchPage: page(botCheck) }, 'YoutubeTranscriptDisabledError', 'Transcript is disabled on this video (abcdefghijk)'],
    ['video without captions', { watchPage: page(noCaptions) }, 'YoutubeTranscriptDisabledError', 'Transcript is disabled on this video (abcdefghijk)'],
    ['captcha page', { watchPage: '<form class="g-recaptcha"></form>' }, 'YoutubeTranscriptTooManyRequestError', 'YouTube is receiving too many requests from this IP and now requires solving a captcha to continue'],
    ['HTTP 429 without a captcha form', { watchPage: '', pageStatus: 429 }, 'YoutubeTranscriptVideoUnavailableError', 'The video is no longer available (abcdefghijk)'],
    ['HTTP 429 on the caption file', { watchPage: page(withCaptions()), captionStatus: 429 }, 'YoutubeTranscriptNotAvailableError', 'No transcripts are available for this video (abcdefghijk)'],
    ['other language', { watchPage: page(withCaptions('de')), lang: 'en' }, 'YoutubeTranscriptNotAvailableLanguageError', 'No transcripts are available in en this video (abcdefghijk). Available languages: de'],
];
for (const [name, answers, error, message] of cases) {
    const result = await run(answers);
    assert.equal(result.error, error, name);
    assert.ok(result.message.endsWith(message), `${name}: ${result.message}`);
}

for (const link of [`https://www.youtube.com/shorts/${ID}`, `https://www.youtube.com/live/${ID}`]) {
    let requests = 0;
    const fetch = async () => { requests += 1; return new Response(''); };
    await assert.rejects(YoutubeTranscript.fetchTranscript(link, { fetch }), /Impossible to retrieve Youtube video ID/, link);
    assert.equal(requests, 0, `${link}: refused before any request`);
    const videoId = link.match(/\/(?:shorts|live)\/([\w-]{11})/)?.[1] ?? link;
    assert.equal(videoId, ID, 'the README one-liner finds the ID');
}

const empty = await run({ watchPage: page(withCaptions()) });
assert.deepEqual(empty.value, [], 'an empty caption file gives an empty array and no error');

const classic = await run({ watchPage: page(withCaptions()), captions: '<text start="1.5" dur="2">hi</text>' });
const srv3 = await run({ watchPage: page(withCaptions()), captions: '<p t="1500" d="2000">hi</p>' });
assert.equal(classic.value[0].offset, 1.5, 'classic caption format: seconds');
assert.equal(srv3.value[0].offset, 1500, 'srv3 caption format: milliseconds');

console.log('All checks pass with youtube-transcript');
