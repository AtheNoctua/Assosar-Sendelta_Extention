import { registerReminders } from './reminders.mjs';

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL('workspace.html') });
});

registerReminders(chrome);
