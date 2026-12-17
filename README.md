# Prompt Jump

**Find a topic in a long ChatGPT conversation and bookmark it for later.** Prompt Jump adds a searchable panel to the right side of [ChatGPT](https://chatgpt.com/) in desktop Chrome.

I built this while revising for an exam. I’d covered five units in one chat, often typing “next” to move on to the next topic. When I wanted to go back to Unit 1, I had to scroll through everything I’d studied since. Prompt Jump uses headings from the replies when it can, so even a list of “next” prompts can turn into a useful study guide.

[Install](#install) · [Try it](#try-it) · [Troubleshooting](#troubleshooting) · [Privacy](#privacy)

## Install

You’ll need desktop Google Chrome. There’s no build step, API key, or separate account.

1. On this GitHub repository, choose **Code → Download ZIP**.
2. Extract the ZIP to a folder you can keep. Open it and locate `manifest.json` and `jump.js`.
3. Enter `chrome://extensions` in Chrome’s address bar and turn on **Developer mode**.
4. Click **Load unpacked** and select the folder that directly contains `manifest.json`.
5. Open or refresh a conversation at [chatgpt.com](https://chatgpt.com/). Click **Jump** on the right or press <kbd>Alt</kbd> + <kbd>Shift</kbd> + <kbd>J</kbd>.

Keep the extracted folder in place. Chrome loads the extension from that folder. For a visual walkthrough, see [Chrome’s installation guide](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked).

## Try it

Suppose you’re revising Unit 5 and want to revisit an explanation from Unit 1.

1. Open **Jump** and search for a phrase you remember, such as `wireless communication`. Search checks both questions and answers in the current chat.
2. If the topic is missing, click **Load earlier**. The panel stays open and keeps your search while the chat scrolls up.
3. Click **☆** beside the result, name it `Unit 1 — Wireless communication`, and choose **Save**.
4. Click the result to jump there. Next time, open **Jump → Bookmarks** in the same conversation and select your saved name.

> **Tip:** To start reading from the beginning, choose **Go to start**. It clears the search and scrolls toward the earliest available message. Choose **Stop** to interrupt loading.

## Controls

| Action | How |
| --- | --- |
| Open or close the panel | **Jump** or **Alt + Shift + J** |
| Open the first search result | Press **Enter** in the search box |
| Rename or remove a bookmark | Click **★** beside the saved topic |
| Search by blocks of page text | Toggle **Text mode** |
| Dismiss the bookmark editor or panel | Press **Esc** while the panel has focus |

## Troubleshooting

**The panel shows Topics (0).** Try **Text mode**. It reads blocks of text when Prompt Jump can’t identify individual messages. It may include unrelated page text. **Go to start** also works with an empty list.

**I can’t find an older answer.** Prompt Jump can only search text the page has loaded. Click **Load earlier** again if loading pauses. Words inside screenshots and unopened attachments aren’t searchable.

**A bookmark stopped working.** Check that you’re in the original saved conversation and branch. Edits, deleted messages, or changes to ChatGPT’s layout can break a bookmark. Find the passage again and save a new one.

**The Jump button is missing.** Check that Prompt Jump is enabled at `chrome://extensions`, then refresh the ChatGPT tab. The extension runs on `chatgpt.com` in the browser. It doesn’t run inside the mobile app.

## Privacy

Prompt Jump reads the text displayed on `https://chatgpt.com/*` to build the topic list. It makes no network requests of its own. Loading older messages scrolls the page so ChatGPT can fetch them normally.

The extension uses Chrome’s `storage` permission to save bookmark names, conversation and topic identifiers, and the detection mode for each bookmark. These stay in the local Chrome profile. A suggested bookmark name can include words from your conversation, so rename sensitive labels before saving on a shared computer.

Deleting a chat won’t clear its local bookmarks. Remove them with **★ → Remove** before deleting the chat, or [uninstall the extension to clear all its local data](https://developer.chrome.com/docs/extensions/reference/api/storage#property-local).

## Updates and feedback

To update, replace the extension files in the folder Chrome already uses, click **Reload** on the Prompt Jump card at `chrome://extensions`, then refresh your ChatGPT tab.

Found a bug? Open a GitHub issue with your Chrome version, what you clicked, what happened, and whether **Text mode** helped. Please crop out private conversations and account details from screenshots.

Prompt Jump is an independent project by [Uttam Rawat](https://github.com/the-introvert20). It isn’t affiliated with or endorsed by OpenAI.
