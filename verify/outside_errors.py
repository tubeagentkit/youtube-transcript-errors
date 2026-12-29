"""Checks the "Errors your except clause can miss" section of the README. Contacts neither YouTube nor a real proxy.

Run:  pip install youtube-transcript-api responses && python verify/outside_errors.py
An assertion that fails means the library changed its behaviour: update the README.
"""
import os
from importlib.metadata import version
from unittest.mock import patch

import requests
import responses
from requests.adapters import HTTPAdapter
from youtube_transcript_api import IpBlocked, YouTubeTranscriptApi, YouTubeTranscriptApiException
from youtube_transcript_api.proxies import GenericProxyConfig, WebshareProxyConfig

PROXY_VARIABLES = ("HTTPS_PROXY", "https_proxy", "ALL_PROXY", "all_proxy", "NO_PROXY", "no_proxy")


def error_of(call):
    try:
        call()
    except Exception as error:
        return error
    raise AssertionError("expected an error")


def error_when_blocked(proxy_config):
    """The error, and how many requests were made, when every answer is HTTP 429."""
    with responses.RequestsMock() as mock:
        mock.get("https://www.youtube.com/watch", status=429)
        error = error_of(lambda: YouTubeTranscriptApi(proxy_config=proxy_config).list("abc"))
        return error, len(mock.calls)


def proxy_used(http_client=None):
    """The proxy the first request goes through when HTTPS_PROXY is set and another proxy is configured."""
    seen = []

    def send(self, request, **options):
        seen.append(options["proxies"].get("https"))
        raise requests.exceptions.ConnectionError("stopped before any connection")

    clean = {name: value for name, value in os.environ.items() if name not in PROXY_VARIABLES}
    with patch.dict(os.environ, {**clean, "HTTPS_PROXY": "http://environment.invalid:1"}, clear=True):
        with patch.object(HTTPAdapter, "send", send):
            config = GenericProxyConfig(https_url="http://configured.invalid:2")
            error_of(lambda: YouTubeTranscriptApi(proxy_config=config, http_client=http_client).list("abc"))
    return seen[0]


def main():
    for config in (None, GenericProxyConfig(https_url="http://proxy.invalid:1")):
        error, _ = error_when_blocked(config)
        assert isinstance(error, IpBlocked), error

    error, requests_made = error_when_blocked(WebshareProxyConfig("user", "password"))
    assert isinstance(error, requests.exceptions.RetryError), error
    assert not isinstance(error, YouTubeTranscriptApiException)
    assert requests_made == 11, requests_made

    error, _ = error_when_blocked(WebshareProxyConfig("user", "password", retries_when_blocked=0))
    assert isinstance(error, IpBlocked), error

    dead_proxy = GenericProxyConfig(https_url="http://127.0.0.1:9")
    with patch.dict(os.environ, {name: "" for name in PROXY_VARIABLES}):
        error = error_of(lambda: YouTubeTranscriptApi(proxy_config=dead_proxy).list("abc"))
    assert isinstance(error, requests.exceptions.ProxyError), error
    assert not isinstance(error, YouTubeTranscriptApiException)

    assert proxy_used() == "http://environment.invalid:1"
    session = requests.Session()
    session.trust_env = False
    assert proxy_used(session) == "http://configured.invalid:2"

    print("All checks pass with youtube-transcript-api", version("youtube-transcript-api"))


if __name__ == "__main__":
    main()
