import { print, getProperty, setProperty, cliExecute, myId, printHtml } from "kolmafia";
import { get, getPlayerIdFromName, getPlayerNameFromId, PeridotOfPeril } from "libram";

const listPropName = "cheesey_random_peridot_list";

export function main(argString = ""): void {
  const args = argString.trim().toLowerCase();
  if (args === "") {
    peridotRandom(getPeridotList());
  } else if (args.startsWith("add ")) {
    addToList(args.slice(4));
  } else if (args.startsWith("a ")) {
    addToList(args.slice(2));
  } else if (args.startsWith("remove ")) {
    removeFromList(args.slice(7));
  } else if (args.startsWith("r ")) {
    removeFromList(args.slice(2));
  } else if (args === "print" || args === "p") {
    printList(getPeridotList(), true);
  } else {
    printHelp();
  }
}

function getPeridotList(): number[] {
  if (getProperty(listPropName) === "") {
    return [];
  }

  return getProperty(listPropName)
    .split(",")
    .map((v) => Number(v));
}

function peridotRandom(lst: number[]): void {
  if (!PeridotOfPeril.have()) {
    print("You kinda need a Peridot of Peril to use this script :(");
    return;
  }

  if (lst.length === 0) {
    print("Set some people to peridot first!");
    return;
  }

  const nameList = lst
    .map((id) => getPlayerNameFromId(id, "return-null"))
    .filter((v) => v !== null);
  const shuffled = shuffleArray(nameList);

  let shuffleIndex = 0;
  while (get("_perilsForeseen") < 3) {
    if (shuffleIndex >= shuffled.length) break;
    cliExecute(`throw Peridot of Peril at ${shuffled[shuffleIndex]}`);
    shuffleIndex += 1;
  }

  if (get("_perilsForeseen") < 3) {
    print(
      "Huh, looks like not many people are out of Ronin currently. Maybe add more people to your list?",
    );
  }
}

function addToList(name: string): void {
  const id = getPlayerIdFromName(name, "return-null");
  if (id === null) return;
  if (id === Number(myId())) {
    print("You can't peridot yourself :P");
    return;
  }
  const lst = getPeridotList();

  print(`Adding ${name}...`);
  if (!lst.includes(id)) {
    lst.push(id);
    setProperty(listPropName, lst.toString());
  }

  printList(getPeridotList(), true);
}

function removeFromList(name: string): void {
  const id = getPlayerIdFromName(name, "return-null");
  if (id === null) return;
  const lst = getPeridotList();

  print(`Removing ${name}...`);
  if (lst.includes(id)) {
    lst.splice(lst.indexOf(id), 1);
    setProperty(listPropName, lst.toString());
  }

  printList(getPeridotList(), true);
}

function printList(lst: number[], sortList = false): void {
  const nameList = lst
    .map((id) => getPlayerNameFromId(id, "return-null"))
    .filter((v) => v !== null);

  if (sortList) {
    nameList.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
  }

  print("Current list of people to Peridot:");
  for (let i = 0; i < nameList.length; i++) {
    print(nameList[i]);
  }
}

function printHelp(): void {
  print("This script automatically sends fruit to people using the Peridot of Peril");
  printHtml(
    "<p>Usage:<br>" +
      "peridot-random - randomly Perils people off of your list of people to Peridot <br>" +
      "peridot-random a[dd] <i>playername</i> - adds a player to your list of people to Peridot<br>" +
      "peridot-random r[emove] <i>playername</i> - removes a player from your list of people to Peridot<br>" +
      "peridot-random p[rint] - prints your list of people to Peridot</p>",
  );
}

function shuffleArray<T>(array: readonly T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
