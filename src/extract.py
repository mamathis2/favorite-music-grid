import requests
from bs4 import BeautifulSoup

URL = "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Ruby_%26_Pok%C3%A9mon_Sapphire:_Super_Music_Collection"
URL = "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_FireRed_%26_Pok%C3%A9mon_LeafGreen:_Super_Music_Collection"
URL = "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_X_%26_Pok%C3%A9mon_Y:_Super_Music_Collection"
URL = "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Diamond_%26_Pok%C3%A9mon_Pearl:_Super_Music_Collection"
URL = "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_HeartGold_%26_Pok%C3%A9mon_SoulSilver:_Super_Music_Collection"
URL = "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Black_%26_Pok%C3%A9mon_White:_Super_Music_Collection"
URL = "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Black_2_%26_Pok%C3%A9mon_White_2:_Super_Music_Collection"
URL = "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Omega_Ruby_%26_Pok%C3%A9mon_Alpha_Sapphire:_Super_Music_Collection"
URL = "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon_Sun_%26_Pok%C3%A9mon_Moon:_Super_Music_Collection"
URL = "https://bulbapedia.bulbagarden.net/wiki/Pok%C3%A9mon:_Let%27s_Go,_Pikachu!_%26_Pok%C3%A9mon:_Let%27s_Go,_Eevee!_Super_Music_Collection"
#URL = "https://bulbapedia.bulbagarden.net/wiki/Nintendo_Music#Pok%C3%A9mon_Scarlet_and_Pok%C3%A9mon_Violet"

def categorize(name):
    """Simple heuristic for assigning categories"""
    name_lower = name.lower()
    if "town" in name_lower or "city" in name_lower:
        return "Towns"
    if "route" in name_lower or "road" in name_lower or "forest" in name_lower or "cave" in name_lower or "surf" in name_lower or "cycling" in name_lower:
        return "Routes"
    if "battle" in name_lower:
        return "Battles"
    if "center" in name_lower or "contest" in name_lower or "tower" in name_lower or "gym" in name_lower or "game corner" in name_lower or "hideout" in name_lower:
        return "SpecialLocations"
    return "Other"

def main():
    r = requests.get(URL)
    soup = BeautifulSoup(r.text, "html.parser")

    discs = {}
    # Find all Disc headers
    for h3 in soup.find_all("h3"):
        if "Disc" in h3.text:
            disc_number = "Disc1" if "Disc 1" in h3.text else "Disc2"
            discs[disc_number] = []

            # The next table after the header contains the tracks
            table = h3.find_next("table")
            for row in table.find_all("tr")[1:]:  # skip header row
                cols = row.find_all("td")
                if len(cols) >= 2:
                    track_name = cols[3].get_text(strip=True)
                    if track_name:
                        discs[disc_number].append(track_name)

    # Build the TypeScript data
    categories = ["Towns", "Routes", "Battles", '"Special locations"', '"Activities/Game states"']
    ts_data = "export const rubySapphireTracks = {\n"
    ts_data += "  \"G/G\": {\n"
    for cat in categories:
        ts_data += f"    {cat}: [\n"
        for disc in discs.values():
            for track in disc:
                if categorize(track) == cat:
                    ts_data += f"      {{ name: \"{track}\", youtubeId: \"\" }},\n"
        ts_data += "    ],\n"
    ts_data += "  }\n};\n"

    # Save to file
    with open("newdata.ts", "w", encoding="utf-8") as f:
        f.write(ts_data)

    print("data.ts generated successfully!")

if __name__ == "__main__":
    main()

