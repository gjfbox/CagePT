# CagePT

**Artificial Intelligence. Actual Cardboard.**

CagePT is an unofficial Nicolas Cage parody with a scripted chat and a soundboard. It runs in the browser with no backend, API key, installation, or runtime dependencies. Chat history lasts for the current page session.

## Run locally

From the repository root, run:

```sh
python3 -m http.server 8000
```

Open [localhost:8000](http://localhost:8000). Type a message or select a suggestion and send it. Auto chooses text for practical questions, checks the clip catalog for reactions, and understands requests like “show me that” and “another take.” You can also choose Audio for a matched Myinstants sound button, Video for a 8–10 second excerpt from classic Cage moments on YouTube, or Text for a scripted reply. Text offers Standard, Unhinged, Deep Reasoning and Enterprise styles. Clip selection uses keywords from the prompt and marks unrelated fallback matches as wild cards. Video mode rotates through equally ranked matches. The 50 excerpts use start and end timestamps in YouTube’s player. Source links can play the full upload. Open the embedded controls to play, or use the source link if the player is unavailable. To expand the chat clip library, add an authorized source and topic tags in `clips.mjs`.

Dictation is optional and requires microphone permission, a compatible browser, and HTTPS or localhost. Your browser may send speech to its provider for recognition. Review dictated text before sending it. Read replies aloud and the spoken soundboard buttons use generic browser text-to-speech. Available voices depend on your browser and device. The effects play as short WAV files through the browser’s native audio controls. On phones, tap an effect to start it. For spoken replies, use Play last reply if automatic narration does not start. Try opening the site in Safari or Chrome if your in-app browser does not offer narration.

## Add licensed soundboard audio

The built-in soundboard ships with original lines and synthesized effects. For a recording you own or have permission to redistribute, put it in an `audio/` folder and add an entry to a category in `sounds.mjs`:

```js
{
  label: "Studio applause",
  src: "./audio/studio-applause.mp3",
  credit: "Original recording by Your Name · Used with permission",
}
```

Include required attribution and retain the source and license terms. Keep media paths relative so they work under the GitHub Pages project URL. The included narration uses generic browser voices. Authentic Nicolas Cage recordings require explicit clearance for public use. Fixed soundboard clips can use cleared recordings. A voice for arbitrary replies requires a separately authorized voice service and an integration that keeps its credentials off the static site.

## Deploy with GitHub Pages

1. Merge the implementation into `main`.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**.
4. Select **main** and **/(root)**, then save.
5. Use the site URL shown in Settings once deployment completes. The default project URL is [gjfbox.github.io/CagePT/](https://gjfbox.github.io/CagePT/).

GitHub Free supports Pages from public repositories. Private repositories require an eligible plan (GitHub Pro for a personal repository on GitHub.com). A Pages site from a personal private repository is publicly accessible when published. GitHub's restricted Pages access is an Enterprise Cloud organization feature. Check [Pages eligibility](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages) and [site visibility](https://docs.github.com/en/enterprise-cloud@latest/pages/getting-started-with-github-pages/changing-the-visibility-of-your-github-pages-site) before enabling it.

## Verify

```sh
node --test
```

Serve the site and try a prompt in each model, keyboard navigation, the soundboard and audio stop, and browser voice controls. Check a narrow viewport and microphone-denied behavior.
