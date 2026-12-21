// puzzles.js — every lock, clue and pickup in the observatory, as pure
// state transitions. Each action returns a sound cue name for audio.js.
// The clue chain: drawer -> screwdriver -> vent -> battery -> keypad safe
// (code = the dead clock's hour) -> iron key; verse book -> symbol dial
// cabinet -> oil + crank -> telescope moonbeam -> crystal key behind the
// painting -> the double-key door.

import {
  SAFE_CODE, DIAL_SYMBOLS, DIAL_ANSWER, ITEMS,
  has, give, consume, say, progress,
} from "./state.js";

function wrongItem(state, wantedName) {
  const sel = state.selected ? ITEMS[state.selected].name : null;
  say(state, sel
    ? `The ${sel} does nothing here. This wants ${wantedName}.`
    : `This wants ${wantedName}.`, "bad");
  return "thunk";
}

// Clicking a hotspot with the right tool in your bag uses it at once;
// selecting the tool first also works, selecting a wrong one is refused.
function toolReady(state, item) {
  return has(state, item) && (state.selected === null || state.selected === item);
}

export const actions = {
  drawer(state, now) {
    const f = state.flags;
    if (!f.drawerOpen) {
      f.drawerOpen = true;
      state.anim.drawer = now;
      say(state, "The desk drawer slides open: a screwdriver, and a note in a careful hand.", "clue");
      progress(state, now);
      return "drawer";
    }
    say(state, "The drawer is open. Take what is inside.", "info");
    return "click";
  },

  takeScrewdriver(state, now) {
    give(state, "screwdriver", now);
    say(state, "Screwdriver in hand. Four screws somewhere are nervous now.", "good");
    progress(state, now);
    return "pickup";
  },

  readNote(state) {
    state.flags.noteRead = true;
    state.panel = "note";
    return "paper";
  },

  clock(state) {
    state.panel = "clock";
    say(state, "The wall clock is dead. Its hands froze at 11:47.", "clue");
    return "click";
  },

  vent(state, now) {
    const f = state.flags;
    if (f.ventOpen) {
      say(state, has(state, "battery") || f.batteryFitted
        ? "The vent gapes empty behind its loose cover."
        : "Behind the vent cover: a fat battery, wired to nothing.", "info");
      return "click";
    }
    if (!toolReady(state, "screwdriver")) {
      if (!has(state, "screwdriver")) {
        say(state, "A vent cover, held by four flat-head screws. You need a screwdriver.", "bad");
        return "thunk";
      }
      return wrongItem(state, "the screwdriver");
    }
    f.ventOpen = true;
    state.anim.vent = now;
    say(state, "Four screws out. Behind the vent cover sits a battery, wired to nothing.", "good");
    progress(state, now);
    return "screw";
  },

  takeBattery(state, now) {
    give(state, "battery", now);
    say(state, "Battery pocketed. Something with a dead keypad would love this.", "good");
    progress(state, now);
    return "pickup";
  },

  safe(state, now) {
    const f = state.flags;
    if (f.safeOpen) {
      say(state, has(state, "ironKey") || f.ironTurned
        ? "The safe stands open and empty, smelling of machine oil."
        : "Inside the safe, on green felt: a heavy iron key.", "info");
      return "click";
    }
    if (!f.batteryFitted) {
      if (toolReady(state, "battery")) {
        f.batteryFitted = true;
        consume(state, "battery");
        state.panel = "keypad";
        say(state, "The battery clicks into the safe's dead keypad. It wakes, blinking. Four digits.", "good");
        progress(state, now);
        return "power";
      }
      if (has(state, "battery")) return wrongItem(state, "the battery");
      say(state, "A keypad safe, dark and dead. Its battery bay underneath is empty.", "bad");
      return "thunk";
    }
    state.panel = "keypad";
    return "click";
  },

  keypadDigit(state, now, digit) {
    if (state.keypadEntry.length >= 4) return "click";
    state.keypadEntry += digit;
    return "beep";
  },

  keypadClear(state) {
    state.keypadEntry = "";
    return "click";
  },

  keypadEnter(state, now) {
    if (state.keypadEntry === SAFE_CODE) {
      state.flags.safeOpen = true;
      state.anim.safe = now;
      state.panel = null;
      state.keypadEntry = "";
      say(state, "11:47 — the hour the clock died. The safe sighs open on an iron key.", "good");
      progress(state, now);
      return "unlock";
    }
    state.keypadShakeUntil = now + 450;
    state.keypadEntry = "";
    say(state, "The keypad buzzes, offended. Four digits, and the room knows them.", "bad");
    return "buzz";
  },

  takeIronKey(state, now) {
    give(state, "ironKey", now);
    say(state, "Iron key taken. One of the door's two locks just got nervous.", "good");
    progress(state, now);
    return "pickup";
  },

  book(state, now) {
    if (!state.flags.bookRead) {
      state.flags.bookRead = true;
      progress(state, now);
    }
    state.panel = "book";
    return "paper";
  },

  cabinet(state) {
    const f = state.flags;
    if (f.cabinetOpen) {
      say(state, "The cabinet stands open: oil can and crank, or the memory of them.", "info");
      return "click";
    }
    state.panel = "dial";
    say(state, "Three symbol wheels guard the cabinet. The room must sing their order.", "clue");
    return "click";
  },

  dialTurn(state, now, wheel) {
    state.dialWheels[wheel] = (state.dialWheels[wheel] + 1) % DIAL_SYMBOLS.length;
    return "dial";
  },

  dialTry(state, now) {
    const shown = state.dialWheels.map((i) => DIAL_SYMBOLS[i]);
    if (shown.join(",") === DIAL_ANSWER.join(",")) {
      state.flags.cabinetOpen = true;
      state.anim.cabinet = now;
      state.panel = null;
      say(state, "Moon, star, comet — the verse was the combination. The cabinet opens: oil and a crank.", "good");
      progress(state, now);
      return "unlock";
    }
    state.dialShakeUntil = now + 450;
    say(state, "The wheels clunk and refuse. A verse somewhere keeps the order.", "bad");
    return "buzz";
  },

  takeOil(state, now) {
    give(state, "oilCan", now);
    say(state, "Oil can taken. Something rusted is about to forgive you.", "good");
    progress(state, now);
    return "pickup";
  },

  takeCrank(state, now) {
    give(state, "crank", now);
    say(state, "Crank handle taken. Square shaft, eager teeth.", "good");
    progress(state, now);
    return "pickup";
  },

  telescope(state, now) {
    const f = state.flags;
    if (f.telescopeTurned) {
      say(state, "The telescope holds its angle. Moonlight pours through it like slow water.", "clue");
      return "click";
    }
    if (!f.mountOiled && toolReady(state, "oilCan")) {
      f.mountOiled = true;
      consume(state, "oilCan");
      say(state, "Oil into the mount's stiff joints. It loosens with a grateful sigh.", "good");
      progress(state, now);
      return "oil";
    }
    if (!f.crankFitted && toolReady(state, "crank")) {
      f.crankFitted = true;
      consume(state, "crank");
      say(state, f.mountOiled
        ? "The crank seats on the square shaft. Wind it."
        : "The crank seats, but the mount is rust-stiff. It needs oil before it will turn.", "good");
      progress(state, now);
      return "click";
    }
    if (f.crankFitted && f.mountOiled) {
      f.telescopeTurned = true;
      state.anim.beam = now;
      say(state, "You wind the crank. The great tube swings, catches the moon, and throws a beam across the room — onto the painting.", "good");
      progress(state, now);
      return "beam";
    }
    if (f.crankFitted && !f.mountOiled) {
      say(state, has(state, "oilCan")
        ? "The crank strains against rust. Oil the mount first."
        : "The crank strains against rust. This mount needs oil, and you have none.", "bad");
      return "thunk";
    }
    if (state.selected && !["oilCan", "crank"].includes(state.selected)) {
      return wrongItem(state, "oil or a crank handle");
    }
    say(state, "A brass telescope on a rust-stiff mount. Its crank is missing, and the plaque reads: 'Point me at the moon and I will point at the secret.'", "clue");
    return "click";
  },

  painting(state, now) {
    const f = state.flags;
    if (f.paintingMoved) {
      say(state, has(state, "crystalKey") || f.crystalTurned
        ? "Behind the painting: a shallow niche, empty now."
        : "In the niche behind the painting, a crystal key glitters in the beam.", "info");
      return "click";
    }
    if (!f.telescopeTurned) {
      say(state, "A painting of this very hill, a century ago. It hangs heavy and will not budge — something must show you where to push.", "bad");
      return "thunk";
    }
    f.paintingMoved = true;
    state.anim.painting = now;
    say(state, "Where the beam strikes, the frame's catch glows. You press it; the painting swings aside on a niche.", "good");
    progress(state, now);
    return "drawer";
  },

  takeCrystalKey(state, now) {
    give(state, "crystalKey", now);
    say(state, "Crystal key taken. It throws rainbows even in the dark.", "good");
    progress(state, now);
    return "pickup";
  },

  door(state, now) {
    const f = state.flags;
    if (f.ironTurned && f.crystalTurned) return "click";
    let turned = false;
    if (!f.ironTurned && toolReady(state, "ironKey")) {
      f.ironTurned = true;
      consume(state, "ironKey");
      turned = true;
    }
    if (!f.crystalTurned && toolReady(state, "crystalKey")) {
      f.crystalTurned = true;
      consume(state, "crystalKey");
      turned = true;
    }
    if (f.ironTurned && f.crystalTurned) {
      state.escaped = true;
      state.anim.door = now;
      say(state, "Iron turns. Crystal turns. The observatory door opens onto cold, free night air.", "good");
      progress(state, now);
      return "door";
    }
    if (turned) {
      const left = f.ironTurned ? "crystal" : "iron";
      say(state, `One lock gives with a deep clunk. The ${left} keyhole still waits.`, "good");
      progress(state, now);
      return "unlock";
    }
    if (state.selected && !["ironKey", "crystalKey"].includes(state.selected)) {
      return wrongItem(state, "a key — iron or crystal");
    }
    const missing = [];
    if (!f.ironTurned) missing.push(has(state, "ironKey") ? "turn the iron key" : "an iron key");
    if (!f.crystalTurned) missing.push(has(state, "crystalKey") ? "turn the crystal key" : "a crystal key");
    say(state, `Two keyholes, iron and crystal. Still needed: ${missing.join(" and ")}.`, "bad");
    return "thunk";
  },

  // Flavour hotspots: the room answers, even when it will not help.
  window(state) {
    say(state, "A fat moon over the hill. Dawn is hours away; the locks are not.", "clue");
    return "click";
  },
  rug(state) {
    say(state, "Under the rug: floorboards, dust, and no trapdoor. The astronomer was not that kind of romantic.", "info");
    return "click";
  },
  lamp(state) {
    say(state, "The oil lamp burns steady. Whoever locked you in wanted you to see the room clearly.", "info");
    return "click";
  },
  globe(state) {
    say(state, "A celestial globe. Someone has inked a small arrow from the moon to a painted hill.", "clue");
    return "click";
  },
  shelf(state) {
    say(state, state.flags.bookRead
      ? "Star atlases, tide tables, and one green book of verses, already read."
      : "Star atlases and tide tables — and one green book of verses, proud of its neighbours.", "clue");
    return "click";
  },
  deskTop(state) {
    say(state, "Star charts, a cold cup of tea, and pencil stubs worn to nubs. The drawer is the interesting part.", "info");
    return "click";
  },
};
