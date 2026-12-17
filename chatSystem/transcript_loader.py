
from youtube_transcript_api import (
    YouTubeTranscriptApi,
    TranscriptsDisabled,
    NoTranscriptFound
)


def load_transcript(video_id):

    api = YouTubeTranscriptApi()

    try:
        transcript_list = api.list(video_id)

        try:
            # First priority: English
            transcript = transcript_list.find_transcript(["en"])
            language = "English"

        except NoTranscriptFound:
            # Second priority: Hindi
            transcript = transcript_list.find_transcript(["hi"])
            language = "Hindi"

        # Fetch outside the inner try-except
        fetched_transcript = transcript.fetch()

        full_transcript = " ".join(
            snippet.text for snippet in fetched_transcript
        )

        if not full_transcript.strip():
            return None

        return full_transcript, language

    except TranscriptsDisabled:
        print("Transcript is disabled.")
        return None

    except NoTranscriptFound:
        print("English or Hindi transcript is not available.")
        return None
