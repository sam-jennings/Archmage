# Game changes worth testing

Copy made 2027-01-02 of the [living list](https://claude.ai/artifact/DJvTDRNLfi5qM5KcVbdy2i), which only Sam can open. Change the list there, not here.

Ready to playtest: a smaller deal with no opening Wild and a simple end check for equal turns. Choose “Test rules” when setting up a plain game on the [online table](https://sam-jennings.github.io/Archmage/web-apps/v2/table/index.html). The [designer page](https://sam-jennings.github.io/Archmage/web-apps/v2/table/index.html?designer) turns each of these on separately, along with the Transfiguration exchange, Echo at four players, Echo at three, Echo without its extra Wilds and one starting counter at five and six.

Nothing here is in the rules. An idea being listed does not mean it is decided. Win rates and scores come from simulated players unless a playtest is named.

## Playtest order

Two to four players come first. Each step keeps what worked and adds one thing. The order is Claude’s suggestion.

| Step | Players | Rules in play | Games | Move on if |
| --- | --- | --- | --- | --- |
| 1 | 4 | **Test rules together:** five-card deal, no opening Wild, end check | 2: last seat, then first | Last seat has time to build, and nothing feels messy |
| 2 | 4 | Step 1 + **Echo**: 15 cards, no extra Wilds | 2: last seat, then first | You rebuild a spell or finish with three or more spells, and a fifth energy isn’t too much to track |
| 3 | 3 | Same as step 2 | 2: last seat, then first | It doesn’t feel too long |
| 4 | 4, then 3 | Step 2 + **Transfiguration trade** | 1 at each | You cast a Transfiguration because you want to, and the Drought doesn’t drag |
| 5 | 2 | Seven-card deal, no Echo, no opening Wild, end check, **Transfiguration trade** | 2: one in each seat | It still feels like the two-player game you like |
| 6 | 2, 3 and 4 | Everything that survived, **with other people** | 1 at each | New players can follow it without help |

Steps 1 to 5 can be played alone against Strong computers. For steps 2 and 3, choose “With Echo” under “Which deck?”, which has no extra Wilds.

- **Test together:** the five-card deal, no opening Wild and the end check. They are small and were simulated as a set. If step 1 feels wrong, turn them off one at a time, starting with the five-card deal.
- **Test apart:** Echo and the Transfiguration trade. Each changes how a game feels, so adding both at once would hide which one caused it.
- **If a step fails:** drop that change and carry on without it. If Echo is too long at three but good at four, stop and rethink, because four shouldn’t have a setup of its own.
- **Write down each time:** seat, score, turns before the Drought, spells at the end, Transfigurations cast, and whether it felt too short, right or too long.
- **Later:** five and six players (one starting counter, then cards up to 20), the face-up Drought card, and the extra Drought counter if rebuilding still feels tight.

## What Sam wants

1. **More Transfiguration casting.** “I feel like transfigurations are rarely made or cast before the drought and mainly there just for final points.” The effect has to feel logical and should send cards to the Arcane Reserve.
2. **A fairer player order.** Any fix should be “applied to all players equally”, not a different rule for each seat.
3. **More options in short games.** At four players “there aren’t enough rounds to restructure spells”, there aren’t enough counters, and the Drought “feels like it hits too soon” from the last seat.
4. **Simpler rules.** Fewer trips to the rulebook.
5. **More varied Spellbooks at four to six players.** “I think it would also make the base game more interesting to have spellbook diversity.” It also matters for the Ascension Trials.
6. **Few quiet turns in a row.** A quiet turn is fine, but “I want to limit the number of times it happens twice in a row for a single player, especially at the 5-6 player count”. Quiet is measured as a turn where the player learns nothing.

   **Parked by Sam on 1 January** until playtest feedback raises it again.

**A limit on all of them:** “I don’t want changes to negatively impact different player counts.”

**One set of rules, as far as possible:** “In a perfect world I’d have one universal set for all counts but there is a big difference between a two and six player game. I want to limit the number of differences but still make all player counts fun.”

## Should the rules differ by player count?

Mostly no. Only the five-card deal looks worth a difference: keep dealing seven cards at two players. The Transfiguration exchange still needs checking at five and six.

The game already has one split, between 2–4 and 5–6 players. At 5–6 the game adds the Echo energy, uses 4 Wilds instead of 2, starts each player with 2 counters instead of 1 and allows 5-card Enchantments instead of 4.

If four-player games still feel short after the test rules, moving that split to 2–3 and 4–6 is the best next step simulated so far. Sam wants to playtest it, so it is now an option on the online table.

Claude’s suggested order for any new difference:

1. Try the change as one rule for everyone.
2. If one count suffers, change only the setup, which is read once, and not how a turn works.
3. Use the existing split before adding a second one.

| Players | Turns each before the Drought | First seat wins | Last seat wins | Transfigurations cast per player | Where it needs help |
| --- | --- | --- | --- | --- | --- |
| 2 | 8 | 64% | 36% | 0.07 | Transfigurations. Has the most time to build. |
| 3 | 6 | 49% | 19% | 0.07 | Transfigurations and turn order. |
| 4 | 4 | 38% | 14% | 0.06 | All three: Transfigurations, turn order and time to build. |
| 5 | 4 | 39% | 11% | 0.25 | Turn order most of all, then time to build. |
| 6 | 3 | 27% | 6% | 0.19 | Time to build most of all, then the last seat. |

These are today’s rules, played by the strongest simulated players. An even share of wins would be 50%, 33%, 25%, 20% and 17%. Five and six players have been playtested least, so trust those rows less.

## Worth testing: more Transfiguration casting

| Change | Status | What we know | Watch for | Player counts |
| --- | --- | --- | --- | --- |
| **Exchange:** casting a Transfiguration discards 1 card and takes 1 from the Array. With 4 or more cards it takes 2. Perfect Transmutations do the same. | Ready to playtest On the designer page it is called “New Transfiguration trade”. | At three players, casts rise from 0.07 to 0.85 each and scores from 36 to 38. Two and four players show a similar rise in casts. More cards reach the Arcane Reserve. | Conjuration casts roughly halve. The Drought runs longer, by about 2 turns each at two players and 1 at three. Five and six players are untested. | One rule for all looks right. Casts rise by a similar amount at two, three and four. Two players get the biggest side effect, the longer Drought. Check five and six first. |
| **Bigger exchange:** discard 2, take 2. With 4 or more cards, take 3. | Idea | Fills the Reserve more than the version above, but gets cast about a third less. | A Drought of about six rounds. | Not known yet. Only simulated at two and three. |

## Worth testing: fairer player order

Today the first seat wins far more than the last: 64% to 36% at two players, 49% to 19% at three and 38% to 14% at four. Under today’s rules, Sam has won both four-player games going first and come last in both going last. With the test rules, Sam has gone last twice, coming third and then winning 22 to 21.

| Change | Status | What we know | Watch for | Player counts |
| --- | --- | --- | --- | --- |
| **Equal turns:** when the Source runs out, finish the round before the Drought starts, so everyone has had the same number of turns. | Waiting on Sam | The clearest gain in fairness, at every player count. At four players the gap falls from 38% v 14% to 30% v 22%. | Sam: “could get messy”. It needs a reshuffle near the end. The Drought gets shorter, so fewer spells are rebuilt. The end check below is simpler. | One rule for all. First v last becomes 58/42 at two, 40/28 at three, 30/22 at four, 27/16 at five and 19/13 at six. Every count gains, two players the least. |
| End check, a simpler version of equal turns: before each Drought round, if there isn’t a card left for everyone, the game ends. | Ready to playtest | Everyone gets the same number of turns, with no reshuffle. With the five-card deal and no opening Wild, first v last at four players is 27% v 18%, from 38% v 14% today. It worked as planned in both playtests so far: all four players had 7 turns. | Less fair than full equal turns, because the first seat still gets first pick. Games lose about a third of a turn each. | One rule for all. It narrows the gap at every count, by about 3 to 8 points when added to the changes Sam is tempted by. Recommended first. |
| **Rotating starter:** the first player changes each round within a game. | Waiting on Sam | Mostly moves the advantage to other seats. With the five-card deal and no opening Wild, it is about as fair as the end check at four players. | Something extra to track each round. One player has to wait through two turns of everyone else each time the start moves. Not recommended. | Would be one rule for all. It suits two players well. At five it is uneven: with the smaller deal and no opening Wild, seats win from 13% to 28%. |
| **No Wild in the opening Array:** replace it with another card. | Ready to playtest | Sam is tempted. Narrows the gap by a few points at most, and is simple to explain. | Too small to fix turn order alone. | One rule for all. It narrows the gap by about 4 to 8 points at four, five and six players. Hardly visible at two and three, with no harm. |

## Worth testing: more options in short games

| Change | Status | What we know | Watch for | Player counts |
| --- | --- | --- | --- | --- |
| **Five-card deal:** deal 5, bind 1 and keep 4, instead of dealing 7 and keeping 6. | Ready to playtest | Sam is tempted. Each player gets about 1 more turn before the Drought at every count. At four players the last seat gets 4.6, up from 3.5. In both playtests so far Sam had 5 from the last seat, against 3 and 4 in earlier games. | Quiet turns: in simulated four-player games, turns where a player learns nothing rise from 10% to 16%. The first playtest had far more, but a fault stopped the computer players learning after they cast, so it can’t settle this. The fault is now fixed. Adds length, not much fairness. About 6% of players can’t learn a spell on turn 1 at two to four players, and 10% at five and six. Variety: at four players, Spellbooks of two spells or fewer rise from 47% to 54%. It more than doubles the players who get two quiet turns in a row at three and four, from about 4% to 9% a game. Dealing six gives about 5%, but adds only half a turn. | Helps most at four, five and six. At two players, games already have the most turns and the winning margin grows from about 27 to 34 points, so keep dealing seven there. Dealing six to everyone avoids a difference but adds only about half a turn at four. |
| **One face-up card in the Drought:** turn over the top card of the Released Reserve. Each turn, take it or draw blind. Replace it when it is taken. | Waiting on Sam | Sam’s idea. It adds a small choice and does no harm. Simulated players take the face-up card on about 3 turns in 10. Scores rise by about 1 point at three to six players and 3 at two. | It doesn’t change the gap between seats, rebuilding, Spellbook variety or game length, and it is one more thing to explain. Turning over a fresh card every turn works out the same. | One rule for all. Everyone gets the choice, but at four to six players the face-up card is taken only about once every two games per player. |
| Echo from four players: add the 15 Echo cards and their 2 Wilds at four, as well as at five and six. | Ready to playtest Sam said yes to testing it, but doesn’t want four players to have a setup of its own; three and four could share one. Adding Echo from three players is suggested, not decided. In simulated test-rules games it takes three players from 6.8 to 8.7 turns before the Drought. It’s on the online table: with three or four players, choose “With Echo” or “With Echo and 2 more wilds” under “Which deck?”. | Four players would play much like three do. With the test rules, turns before the Drought rise from 5.0 to 6.7 (three players get 6.8), scores from 20 to 32 (three score 36), and Spellbooks of two spells or fewer fall from 54% to 28%. | It doesn’t help the last seat. Keep one starting counter, because a second one favours the first seat. Echo would move into the basic game, and expansions tested at four without it need another look. | Moves the existing split from 2–4 v 5–6 to 2–3 v 4–6, so it adds no new one. The biggest step would then be from four to five players, 6.7 turns to 4.7. |
| **Extra counter in the Drought:** gain 1 more on every Drought turn. | Idea | Aimed at having too few counters to restructure. With equal turns at four players, spells rebuilt rise from 0.51 to 0.78 a game. | No effect on fairness. Try it only if rebuilding still feels tight after the changes above. | One rule for all would work at two to four. Each gains about 0.3 rebuilt spells a game, which matters most at four, where there are fewest. Five and six are untested and already start with an extra counter. |

## Worth testing: simpler rules

All four would be one rule for every player count.

| Change | Status | What we know |
| --- | --- | --- |
| Merge Learn and Empower into one action. | Waiting on Sam | Claude recommends it. |
| Name spells by their pattern first, such as “same number” or “run”. | Waiting on Sam | In the 26 December playtest, one player couldn’t remember the spell types by name and asked for a cheat sheet. |
| When the Source is short, cast as much of the spell as it allows. | Waiting on Sam | Untested. |
| Use one tiebreaker, then share the win. | Waiting on Sam | Untested. |

## Older ideas for particular player counts

| Change | Status | What we know | Does it add a difference? |
| --- | --- | --- | --- |
| Two players: make the Array more contested, with a 3-card Array, a card swept away each round, or a way to take a card and bury it. | Idea | Raised in July and parked. A 3-card Array made four-player games worse, so it would be for two players only. | Yes, a new one for two players only. Hold it unless two-player games feel flat after the changes above. |
| Five and six players: try 4 Wilds against 6. | Idea | Needs a live five-player game. | No. It only changes a number in the existing 5–6 setup. |
| Five and six players: make Enchantments and Conjurations more worthwhile. | Idea | In the five-player playtest only 2 of 5 players learned an Enchantment. No specific rule proposed yet. | Possibly not, if it stays inside the 5–6 setup. In simulations, learning an early Enchantment hurts most at five and six, a little at three and four, and may help at two. A boost for everyone could make it too strong at two. |

## Keep an eye on

No change is proposed for these yet.

- **Spellbook variety.** Simulated players finish with two spells or fewer 8% of the time at two players, 23% at three, 47% at four, 35% at five and 64% at six. The cause is cards per player. The five-card deal makes it slightly worse at four (54%), so count spells in playtests. Echo at four players would bring it down to about 21%, but adds a fifth energy to the basic game. It is listed under more options in short games.
- **Wilds.** One is worth about 10 points at two players and 5 to 7 at three to six. If they start to feel unfair, spells using a Wild could score a few points less. That is untested.
- **Early Enchantments.** Learning one before you have anything to cast can feel empty.
- **Drought length.** It depends on how much players discard, and has run from 4 to 7 rounds in playtests.
- **Perfect Transmutations.** They bring in about half of all points in simulated games.

## Expansions

- **Schism:** in the Drought, keep the Rift or have each player draw 2. Sam to choose.
- **Schools:** check whether the Harmonists’ bonus is almost automatic, and whether Depthseekers should leave out Perfect Transmutations.
- **Rituals & Mastery Seals:** first play of version 0.2, including whether Perfect Transmutations should earn Seals. They don’t at the moment.
- **Ascension Trials:** play the rulebook text, C1, Undivided Power and, at two players, Undivided Duel.

## Turned down by Sam

| Idea | Why |
| --- | --- |
| Cut Reshape | Rebuilding four spells would cost 8 counters instead of 4. |
| Let a Wild change its number freely | Overpowered. |
| Transfigurations of 4 or more cards discard nothing | An illogical jump from the smaller sizes. |
| Different rules for different seats | A change should apply to everyone equally. |
| Turn cards sideways instead of using counters | Impractical with multi-card spells. |
| Schism without the Tithe | Ruled out as an option for its Drought. |
| Keep the Array in the Drought, with five face-up cards to take from | Sam doesn’t like it. One face-up card, under more options in short games, is Sam’s variation. |

## Simulated and not recommended

Sam has not ruled on these. They are here so they aren’t suggested again without new evidence.

| Idea | Result |
| --- | --- |
| Only Transfiguration or Perfect Transmutation holders may draw from the Array | Scores fall from 36 to about 33 at three players and Transfigurations are still rarely cast (0.17 each). |
| Transfigurations swap equal numbers of cards at every size | Still rarely cast (0.14 each). |
| Always discard 1 and take 2 | Becomes a must-have spell. |
| Count Enchantments once per turn | Almost no effect on average, but allows big last-turn rebuilds. |
| Shuffle the Reserve back in and play on | No help at four players. |
| 3-card Array at four players | Worse. |
| Five- and six-player setup at four players, with its second starting counter | Makes the first seat stronger. The second counter causes it, not Echo. |
| Deal four cards | 24% of players can’t learn a spell on turn 1. |
| Lowest score goes first, reversing the order each round, or no casting in the first two rounds | Equal turns looked like the better fix for turn order. |
| Cards above 15 at higher player counts | Adds turns as well as Echo does, card for card, but big Conjurations take over. At four players they go from 11% of points to 32% with cards up to 18, and 49% up to 20. With the test rules, cards up to 20 give them 89% of points at two players and 68% at three. Spellbooks vary less than with Echo. |
| Only part of Echo at four players, such as 1 to 10 | Works almost as well, but adds a third setup and another sort. |
| Fewer values at two players, such as 1 to 12 | Shortens the game by about 2 turns, but Perfect Transmutations rise from 57% to 85% of points. |
| Rebalance the score table to make player order fairer | Eight tables left the gap at four players about the same or wider. Making big spells worth less does cut Spellbooks of two spells or fewer from 25% to 11%, so it may be worth testing later for variety. |
