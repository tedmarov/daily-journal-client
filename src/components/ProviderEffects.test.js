import React, { useContext } from "react";
import { act, fireEvent, render, wait } from "@testing-library/react";
import { EntryContext, EntryProvider } from "./EntryProvider";
import { EntryList } from "./EntryList";
import { MoodContext, MoodProvider } from "./mood/MoodProvider";

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

test("provider request functions remain stable when their state changes", async () => {
  global.fetch = jest.fn(() => Promise.resolve({ json: () => Promise.resolve([]) }));
  let latest;

  const Consumer = () => {
    const entries = useContext(EntryContext);
    const moods = useContext(MoodContext);
    latest = { getEntries: entries.getEntries, searchEntries: entries.searchEntries, getMoods: moods.getMoods };
    return (
      <>
        <button onClick={() => entries.setEntry({ id: 1 })}>Change entry</button>
        <button onClick={moods.getMoods}>Load moods</button>
      </>
    );
  };

  const { getByText } = render(
    <EntryProvider>
      <MoodProvider><Consumer /></MoodProvider>
    </EntryProvider>
  );
  const initial = latest;
  fireEvent.click(getByText("Change entry"));
  await act(async () => {
    fireEvent.click(getByText("Load moods"));
  });

  expect(latest.getEntries).toBe(initial.getEntries);
  expect(latest.searchEntries).toBe(initial.searchEntries);
  expect(latest.getMoods).toBe(initial.getMoods);
});

test("entry effects fetch once on load and again for a new search", async () => {
  global.fetch = jest.fn(() => Promise.resolve({ json: () => Promise.resolve([]) }));
  let rendered;

  await act(async () => {
    rendered = render(
      <EntryProvider>
        <MoodProvider><EntryList /></MoodProvider>
      </EntryProvider>
    );
  });
  fireEvent.keyUp(rendered.getByRole("textbox"), { target: { value: "focus" } });
  await wait(() => expect(global.fetch).toHaveBeenCalledWith("http://localhost:8088/entries?q=focus"));

  expect(global.fetch.mock.calls.map(([url]) => url)).toEqual([
    "http://localhost:8088/entries",
    "http://localhost:8088/entries?q=",
    "http://localhost:8088/moods",
    "http://localhost:8088/entries?q=focus"
  ]);
});
