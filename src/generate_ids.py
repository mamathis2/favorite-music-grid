import json
import string
import random
import json5
import yt_dlp

DATA_TS_PATH = "data.ts"
OUTPUT_TS_PATH = "data_with_ids.ts"

def generate_youtube_id(track_name):
    ydl_opts = {
        'format': 'bestaudio/best',
        'quiet': True,
        'noplaylist': True,
        'skip_download': True,
        'default_search': 'ytsearch1',  # search YouTube, only first result
    }
    with yt_dlp.YoutubeDL(ydl_opts) as ydl:
        try:
            info = ydl.extract_info(track_name, download=False)
            if 'entries' in info:
                video = info['entries'][0]  # first search result
            else:
                video = info
            return video['id']
        except Exception as e:
            print(f"Error searching {track_name}: {e}")
            return None

def load_options_from_ts(file_path):
    """
    Extracts the `options` object literal from a TypeScript file and parses it with json5.
    """
    with open(file_path, "r", encoding="utf-8") as f:
        content = f.read()

    start_index = content.find("export const options")
    if start_index == -1:
        raise ValueError("Could not find 'export const options' in file.")

    # Extract everything after the first '='
    content = content[start_index:]
    content = content.split("=", 1)[1].strip()

    # Find the closing brace of the options object
    brace_count = 0
    end_index = 0
    for i, c in enumerate(content):
        if c == "{":
            brace_count += 1
        elif c == "}":
            brace_count -= 1
            if brace_count == 0:
                end_index = i + 1
                break

    object_literal = content[:end_index]

    # Parse with json5
    return json5.loads(object_literal)

def populate_youtube_ids(options_dict):
    """
    Fills empty youtubeId fields with random 11-char IDs
    """
    for game, categories in options_dict.items():
        for category, tracks in categories.items():
            for track in tracks:
                if not track.get("youtubeId"):
                    track["youtubeId"] = generate_youtube_id(track["name"])
    return options_dict

def save_options_to_ts(options_dict, file_path):
    """
    Saves the options object back to TypeScript with proper export.
    """
    ts_content = "export const options = " + json.dumps(options_dict, indent=1) + ";"
    with open(file_path, "w", encoding="utf-8") as f:
        f.write(ts_content)

if __name__ == "__main__":
    options = load_options_from_ts(DATA_TS_PATH)
    populated_options = populate_youtube_ids(options)
    save_options_to_ts(populated_options, OUTPUT_TS_PATH)
    print(f"Populated data saved to {OUTPUT_TS_PATH}")

