import React, { useState, useEffect } from "react";
import Confetti from "react-confetti";

// SFW meme-style victory messages
const sfwMessages = [
  "Winner winner chicken dinner!",
  "Absolute unit of victory!",
  "You didn’t just win… you DOMINATED!",
  "Certified legend status achieved!",
  "The prophecy foretold this win.",
  "Victory smells like greatness!",
  "You win. Everyone else cries.",
  "You came. You saw. You conquered.",
  "This dub was built different.",
  "Winner vibes only!",
  "Bro won so hard they patched him in the next update.",
  "Opponents are still loading after that win.",
  "Everyone else took the L express.",
  "Absolute menace to society levels of winning.",
  "You clapped them so hard it echoed.",
  "Certified sweat-free victory.",
  "The losers are still trying to figure out what happened.",
  "Imagine losing this badly… couldn’t be you.",
  "Your win rate just filed a restraining order on the losers.",
  "Cleanest W in recorded human history.",
  "Losers got ratio’d in real life.",
  "This win has been sent to the simulation admins for review.",
  "You won so hard the respawn timer increased.",
  "Losers are reinstalling the tutorial.",
  "Someone call tech support—the losers just crashed.",
  "That win aged like fine memes.",
  "Victory hit different today.",
  "Losers are now legally your side characters.",
  "W so large it's visible from space.",
  "Your win has been added to the national archives.",
  "The losers have left the chat.",
  "Bro didn’t just win, they speedran greatness.",
  "The scoreboard cried when it saw the result.",
  "Losers are reconsidering all life decisions.",
  "This win just went platinum.",
  "Opponents folded like cheap lawn chairs.",
  "Your victory is now a mandatory case study.",
  "Losers got hit with the uninstall combo.",
  "Clean sweep so hard the room sparkles now.",
  "That W hit harder than a plot twist.",
  "Losers lagged in real life.",
  "You dismantled them like IKEA furniture.",
  "That win sent the losers into a character arc.",
  "You swept so hard even Roombas are impressed.",
  "The losers disappeared faster than my paycheck.",
];

// NSFW-style (salty, harsher) messages with {winner} and {loser} placeholders
const nsfwMessages = [
  "{winner} damn near erased {loser} from existence.",
  "{loser} played like absolute shit against {winner}.",
  "{winner} kicked {loser}'s ass so hard it left a crater.",
  "{loser} pissed away every chance they had vs {winner}.",
  "{winner} turned {loser} into a complete bastardized highlight reel.",
  "{winner} absolutely wrecked {loser}.",
  "{loser} just got farmed by {winner}.",
  "{winner} turned {loser} into a tutorial example.",
  "{winner} didn’t just win, they deleted {loser} from the lobby.",
  "{loser} rolled up to win and rolled straight into {winner} instead.",
  "That wasn’t a match, that was {winner} bullying {loser}.",
  "{winner} speedran {loser}'s hopes and dreams.",
  "{loser} just unlocked the ‘hard carried by failure’ achievement vs {winner}.",
  "{winner} cooked {loser} so hard the kitchen closed.",
  "{loser} took an L so loud even mute heard it—courtesy of {winner}.",
  "{winner} turned {loser}'s gameplay into a blooper reel.",
  "{loser} rolled the dice and got ‘owned by {winner}’ instead.",
  "{winner} hit {loser} with the full-season highlight reel.",
  "{loser} tried their best. Unfortunately, {winner}'s worst is still better.",
  "{winner} walked in. {loser} logged out.",
  "{loser} just became the background character in {winner}'s victory montage.",
  "{winner} made {loser} question every life decision.",
  "{loser} just got folded, spindled, and filed by {winner}.",
  "{winner} took the W and left {loser} holding emotional patch notes.",
  "{winner} treated {loser} like an unskippable ad.",
  "{loser} got bounced out of the arena by {winner}.",
  "{winner} clutched so hard {loser} dropped the controller.",
  "{loser} is going to see {winner}'s name in every loading screen from now on.",
  "{winner} erased {loser} from the scoreboard.",
  "{loser} got hit by the ‘outplayed by {winner}’ patch.",
  "{winner} farmed {loser} like XP.",
  "{loser} just got combo’d into next week by {winner}.",
  "{winner} casually turned {loser} into content.",
  "{loser} rolled a 7 and rolled straight into {winner}'s highlight reel.",
  "{winner} took the crown while {loser} took notes.",
  "{loser} tried strategy. {winner} responded with dominance.",
  "{winner} outplayed, outscored, and out-lasted {loser}.",
  "{loser} became the official example of \"don’t do this\" vs {winner}.",
  "{winner} gave {loser} the full L deluxe package.",
  "{loser} got dragged across all 15 rounds by {winner}.",
  "{winner} turned {loser}'s big brain plays into small brain clips.",
  "{loser} rolled dice, {winner} rolled them.",
  "{winner} took the dub and left {loser} holding pure copium.",
  "{loser} is now legally required to respect {winner}'s game.",
];

function fillTemplate(template, winners, losers) {
  const winnerName =
    winners.length > 0
      ? winners[Math.floor(Math.random() * winners.length)]
      : "The winner";
  const loserName =
    losers.length > 0
      ? losers[Math.floor(Math.random() * losers.length)]
      : "the others";

  return template
    .replace(/\{winner\}/g, winnerName)
    .replace(/\{loser\}/g, loserName);
}

function App() {
  const [score, setScore] = useState(0);
  const [pressCount, setPressCount] = useState(0);
  const [names, setNames] = useState([]);
  const [bankedPoints, setBankedPoints] = useState({});
  const [newName, setNewName] = useState("");
  const [round, setRound] = useState(1);
  const [playersBankedThisRound, setPlayersBankedThisRound] = useState([]);
  const [selectingBanker, setSelectingBanker] = useState(false);
  const [selectedBanker, setSelectedBanker] = useState(null);
  const [gameOver, setGameOver] = useState(false);
  const [winners, setWinners] = useState([]);
  const [memeMessage, setMemeMessage] = useState("");
  const [roundInsult, setRoundInsult] = useState("");
  const [nsfwMode, setNsfwMode] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(null);
  const [history, setHistory] = useState([]);

  const totalRounds = 15;

  // Derived losers list for templating
  const losers = names.filter((n) => !winners.includes(n));

  // Rotate meme messages every few seconds on the win screen, non-repeating until pool is exhausted
  useEffect(() => {
    if (!gameOver) return;
    if (names.length === 0) return;

    const pool = nsfwMode ? nsfwMessages : sfwMessages;
    let unused = [...pool];

    const updateMessage = () => {
      if (unused.length === 0) unused = [...pool];
      const index = Math.floor(Math.random() * unused.length);
      const template = unused[index];
      unused.splice(index, 1);
      setMemeMessage(fillTemplate(template, winners, losers));
    };

    updateMessage();
    const id = setInterval(updateMessage, 6000);
    return () => clearInterval(id);
  }, [gameOver, nsfwMode, winners, losers, names.length]);

  const nextIndex = (prev) => {
    if (prev === null || names.length === 0) return prev;
    return (prev + 1) % names.length;
  };

  const startGame = () => {
    if (names.length === 0) {
      alert("Add at least one player before starting the game.");
      return;
    }
    const randomIndex = Math.floor(Math.random() * names.length);
    setCurrentPlayerIndex(randomIndex);
    setGameStarted(true);
    setGameOver(false);
    setScore(0);
    setPressCount(0);
    setRound(1);
    setPlayersBankedThisRound([]);
    setWinners([]);
    setMemeMessage("");
    setRoundInsult("");
    setHistory([]);
  };

  const finishGame = (points) => {
    const values = Object.values(points);
    if (values.length === 0) {
      setWinners([]);
      setGameOver(true);
      return;
    }
    const maxPoints = Math.max(...values);
    const winnersArr = Object.entries(points)
      .filter(([, p]) => p === maxPoints)
      .map(([name]) => name);
    setWinners(winnersArr);
    setGameOver(true);
  };

  const endRound = (nextStarterIndex = null, pointsOverride = null) => {
    const points = pointsOverride || bankedPoints;
    setHistory([]); // clear rollback history between rounds

    if (round >= totalRounds) {
      finishGame(points);
    } else {
      setRound((prev) => prev + 1);
      setScore(0);
      setPressCount(0);
      setPlayersBankedThisRound([]);
      setSelectingBanker(false);
      setSelectedBanker(null);
      setRoundInsult("");
      if (typeof nextStarterIndex === "number") {
        setCurrentPlayerIndex(nextStarterIndex);
      }
    }
  };

  const pressNumber = (num) => {
    if (!gameStarted || gameOver) return;

    // Save history snapshot for rollback
    setHistory((prev) => [
      ...prev,
      { score, pressCount, currentPlayerIndex, round },
    ]);

    const rollerIndex = currentPlayerIndex;
    const rollerName = rollerIndex !== null ? names[rollerIndex] : null;

    const newCount = pressCount + 1;
    setPressCount(newCount);

    // First 3 presses: 7 gives 70 points, round continues
    if (num === 7 && newCount <= 3) {
      setScore((prev) => prev + 70);
      setCurrentPlayerIndex((prev) => nextIndex(prev));
      return;
    }

    // After first 3 presses: 7 ends the round and insults the roller
    if (num === 7 && newCount > 3) {
      if (rollerName) {
        const pool = nsfwMode ? nsfwMessages : sfwMessages;
        const template = pool[Math.floor(Math.random() * pool.length)];
        const flash = template
          .replace(/\{winner\}/g, "Everyone else")
          .replace(/\{loser\}/g, rollerName);
        setRoundInsult(flash);
        setTimeout(() => setRoundInsult(""), 3000);
      }

      let nextStarter = null;
      if (names.length > 0 && rollerIndex !== null) {
        nextStarter = (rollerIndex + 1) % names.length;
      }
      endRound(nextStarter);
      return;
    }

    // Normal scoring
    setScore((prev) => prev + num);
    setCurrentPlayerIndex((prev) => nextIndex(prev));
  };

  const doubleScore = () => {
    if (!gameStarted || gameOver) return;
    setHistory((prev) => [
      ...prev,
      { score, pressCount, currentPlayerIndex, round },
    ]);
    setScore((prev) => prev * 2);
  };

  const addName = () => {
    const trimmed = newName.trim();
    if (trimmed !== "" && !names.includes(trimmed)) {
      setNames((prev) => [...prev, trimmed]);
      setBankedPoints((prev) => ({ ...prev, [trimmed]: 0 }));
      setNewName("");
    }
  };

  const bankButton = () => {
    if (!gameStarted || gameOver) return;

    const availableNames = names.filter(
      (name) => !playersBankedThisRound.includes(name)
    );

    if (availableNames.length === 0) {
      alert("All players have already banked this round!");
      return;
    }

    setSelectingBanker(true);
    setSelectedBanker(null);
  };

  const confirmBank = () => {
    if (!selectedBanker) {
      alert("Please select a player to bank the points.");
      return;
    }

    const updatedList = [...playersBankedThisRound, selectedBanker];
    setPlayersBankedThisRound(updatedList);

    setBankedPoints((prev) => {
      const updatedPoints = {
        ...prev,
        [selectedBanker]: (prev[selectedBanker] || 0) + score,
      };

      // If everyone has banked this round, end the round
      if (updatedList.length === names.length) {
        endRound(null, updatedPoints);
      }

      return updatedPoints;
    });

    setSelectingBanker(false);
    setSelectedBanker(null);
  };

  const playAgain = () => {
    setScore(0);
    setPressCount(0);
    setRound(1);
    setPlayersBankedThisRound([]);
    setBankedPoints(Object.fromEntries(names.map((n) => [n, 0])));
    setSelectingBanker(false);
    setSelectedBanker(null);
    setGameOver(false);
    setWinners([]);
    setMemeMessage("");
    setRoundInsult("");
    setGameStarted(false);
    setCurrentPlayerIndex(null);
    setHistory([]);
  };

  const rollback = () => {
    if (history.length === 0) return;
    const last = history[history.length - 1];
    setHistory((prev) => prev.slice(0, -1));
    setScore(last.score);
    setPressCount(last.pressCount);
    setCurrentPlayerIndex(last.currentPlayerIndex);
    setRound(last.round);
  };

  const controlsDisabled = !gameStarted || gameOver || names.length === 0;
  const rollbackDisabled = history.length === 0 || controlsDisabled;

  // WIN SCREEN
  if (gameOver) {
    return (
      <div className="relative flex flex-col items-center justify-center h-screen bg-white overflow-hidden">
        <Confetti recycle={true} numberOfPieces={400} />

        <h1
          style={{
            fontFamily: "Comic Sans MS",
            fontSize: "3rem",
            textAlign: "center",
            color: "purple",
          }}
        >
          {winners.length > 0 ? winners.join(", ") : "No one"} WINS!
        </h1>

        <h2
          className="transition-opacity duration-2000 ease-in-out opacity-100"
          style={{
            fontFamily: "Comic Sans MS",
            fontSize: "2rem",
            textAlign: "center",
            color: "#333",
            marginTop: "1rem",
          }}
        >
          {memeMessage}
        </h2>

        <button
          onClick={playAgain}
          className="mt-6 p-4 bg-blue-500 text-white rounded-2xl hover:bg-blue-600 text-2xl"
        >
          Play Again
        </button>
      </div>
    );
  }

  // MAIN GAME UI
  return (
    <div className="flex flex-col items-center p-6 select-none">
      <h1 className="text-3xl font-bold mb-2">Number Press Game</h1>
      <div className="text-2xl font-semibold mb-1">
        Round: {round} / {totalRounds}
      </div>
      {gameStarted && currentPlayerIndex !== null && (
        <div className="mb-2 text-xl">
          Current roller:{" "}
          <span className="font-bold">{names[currentPlayerIndex]}</span>
        </div>
      )}
      <div className="text-4xl font-semibold mb-4">Score: {score}</div>
      {roundInsult && (
        <div className="mb-4 text-red-600 text-lg font-bold animate-pulse">
          {roundInsult}
        </div>
      )}

      <div className="flex items-center gap-4 mb-4">
        <button
          onClick={startGame}
          className="px-4 py-2 bg-purple-500 text-white rounded-xl hover:bg-purple-600 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={names.length === 0 || gameStarted}
        >
          {gameStarted ? "Game In Progress" : "Start Game"}
        </button>

        <button
          onClick={rollback}
          className="px-4 py-2 bg-red-500 text-white rounded-xl hover:bg-red-600 disabled:opacity-50 disabled:cursor-not-allowed"
          disabled={rollbackDisabled}
        >
          Roll Back
        </button>

        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={nsfwMode}
            onChange={(e) => setNsfwMode(e.target.checked)}
          />
          NSFW insult mode
        </label>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-4">
        {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => {
          const isSeven = num === 7;
          const btnStyle = isSeven
            ? pressCount < 3
              ? "bg-green-400 hover:bg-green-500 text-white"
              : "bg-red-600 hover:bg-red-700 text-white"
            : "bg-gray-200 hover:bg-gray-300";

          return (
            <button
              key={num}
              onClick={() => pressNumber(num)}
              className={`p-6 text-2xl rounded-2xl shadow ${btnStyle} ${
                controlsDisabled ? "opacity-50 cursor-not-allowed" : ""
              }`}
              disabled={controlsDisabled}
            >
              {num}
            </button>
          );
        })}

        <button
          onClick={doubleScore}
          className={`col-span-3 p-6 text-3xl bg-green-500 text-white rounded-2xl shadow hover:bg-green-600 ${
            controlsDisabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
          disabled={controlsDisabled}
        >
          DOUBLE
        </button>

        <button
          onClick={bankButton}
          className={`col-span-3 p-6 text-3xl bg-yellow-500 text-white rounded-2xl shadow hover:bg-yellow-600 ${
            controlsDisabled ? "opacity-50 cursor-not-allowed" : ""
          }`}
          disabled={controlsDisabled}
        >
          BANK
        </button>
      </div>

      {selectingBanker && (
        <div className="mb-4">
          <h2 className="font-medium mb-2">Select a player to bank:</h2>
          <div className="flex flex-col gap-2">
            {names
              .filter((n) => !playersBankedThisRound.includes(n))
              .map((name) => (
                <label key={name} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="banker"
                    value={name}
                    checked={selectedBanker === name}
                    onChange={() => setSelectedBanker(name)}
                  />
                  {name}
                </label>
              ))}
          </div>

          <button
            onClick={confirmBank}
            className="mt-2 p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            Save
          </button>
        </div>
      )}

      <div className="flex gap-2 mb-4">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Add name"
          className="p-2 border rounded"
        />
        <button
          onClick={addName}
          className="p-2 bg-blue-500 text-white rounded hover:bg-blue-600"
        >
          Add Name
        </button>
      </div>

      {names.length > 0 && (
        <div className="text-lg font-medium">
          <h2>Banked Points:</h2>
          <ul>
            {names.map((name) => (
              <li key={name}>
                {name}: {bankedPoints[name] ?? 0}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
