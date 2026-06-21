import { ChessFact, SavingTip } from './types';

export const CHESS_FACTS: ChessFact[] = [
  { fact: "The number of possible chess games is greater than the number of atoms in the observable universe.", category: 'history' },
  { fact: "The word 'checkmate' comes from the Persian phrase 'Shah Mat' meaning 'the King is dead.'", category: 'history' },
  { fact: "The longest chess game theoretically possible is 5,949 moves.", category: 'history' },
  { fact: "Opening tip: Control the center with pawns (e4/d4) before developing pieces.", category: 'opening' },
  { fact: "The Italian Game (1.e4 e5 2.Nf3 Nc6 3.Bc4) is one of the oldest recorded openings — great for beginners.", category: 'opening' },
  { fact: "In the Sicilian Defense (1.e4 c5), Black immediately fights for the center. It's the most popular response to 1.e4.", category: 'opening' },
  { fact: "Tactic: Always check if your opponent's pieces are undefended. Free captures win games.", category: 'tactic' },
  { fact: "A fork is when one piece attacks two enemy pieces at once. Knights are the best at this.", category: 'tactic' },
  { fact: "A pin is when a piece can't move because it would expose a more valuable piece behind it.", category: 'tactic' },
  { fact: "Tip: Develop your knights before your bishops. Knights need more moves to reach good squares.", category: 'tip' },
  { fact: "Tip: Castle early to keep your king safe and connect your rooks.", category: 'tip' },
  { fact: "Tip: Don't move the same piece twice in the opening unless you have a good reason.", category: 'tip' },
  { fact: "The fastest possible checkmate is the Fool's Mate — just 2 moves (1.f3 e5 2.g4 Qh4#).", category: 'history' },
  { fact: "Magnus Carlsen became a Grandmaster at age 13. He held the world championship for 10 years.", category: 'history' },
  { fact: "The Queen is the most powerful piece but wasn't always — it used to move only one square diagonally.", category: 'history' },
  { fact: "Tactic: A discovered attack happens when you move one piece to reveal an attack from another.", category: 'tactic' },
  { fact: "Tip: In the endgame, activate your king. It becomes a strong piece when there's less danger.", category: 'tip' },
  { fact: "The London System (1.d4 2.Nf3 3.Bf4) is solid, easy to learn, and works against almost anything.", category: 'opening' },
  { fact: "Tip: Ask yourself 'what is my opponent threatening?' before every move.", category: 'tip' },
  { fact: "A skewer is like a reverse pin — the more valuable piece is in front and forced to move, exposing the piece behind.", category: 'tactic' },
  { fact: "Chess originated in India around the 6th century. It was called 'Chaturanga.'", category: 'history' },
  { fact: "Tip: Rooks belong on open files (columns with no pawns). That's where they shine.", category: 'tip' },
  { fact: "The King's Indian Defense lets Black build a solid position and counterattack later. Very dynamic.", category: 'opening' },
  { fact: "Tactic: When you see a good move, look for a better one. The first idea isn't always the best.", category: 'tactic' },
  { fact: "Tip: Trade pieces when you're ahead in material. Simplify the position and convert your advantage.", category: 'tip' },
  { fact: "Bobby Fischer learned chess at age 6 and became the youngest US Chess Champion at 14.", category: 'history' },
  { fact: "The Ruy Lopez (1.e4 e5 2.Nf3 Nc6 3.Bb5) has been played for 500+ years and is still popular at all levels.", category: 'opening' },
  { fact: "Tip: Don't bring your queen out too early — it can get chased around and you'll waste moves.", category: 'tip' },
  { fact: "A zugzwang is when any move you make worsens your position. Sometimes the best move is... having none.", category: 'tactic' },
  { fact: "Tip: Play 10-minute games to improve. Bullet is fun but you don't learn as much.", category: 'tip' },
];

export const SAVING_TIPS: SavingTip[] = [
  { tip: "Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings.", category: 'practical' },
  { tip: "Before buying something, wait 24 hours. If you still want it tomorrow, consider it.", category: 'mindset' },
  { tip: "Track every expense for a week without changing habits. Awareness alone changes behavior.", category: 'practical' },
  { tip: "Set up automatic transfers to savings on payday. Pay yourself first.", category: 'practical' },
  { tip: "The latte factor: Small daily expenses ($5/day = $1,825/year) add up fast.", category: 'mindset' },
  { tip: "Unsubscribe from marketing emails. You can't buy what you don't see.", category: 'practical' },
  { tip: "Cook one more meal at home per week. That's ~$600-800 saved per year.", category: 'practical' },
  { tip: "Your savings rate matters more than your income. Someone earning $50k saving 30% beats someone earning $100k saving 5%.", category: 'mindset' },
  { tip: "Index funds outperform 90% of actively managed funds over 10+ years. Keep it simple.", category: 'investing' },
  { tip: "An emergency fund (3-6 months expenses) is the foundation. Build this first.", category: 'practical' },
  { tip: "Compound interest is the 8th wonder of the world. Starting early beats starting big.", category: 'investing' },
  { tip: "Ask yourself: 'How many hours of work does this cost me?' Think in hours, not dollars.", category: 'mindset' },
  { tip: "Review your subscriptions monthly. Cancel anything you haven't used in 30 days.", category: 'practical' },
  { tip: "Don't upgrade your lifestyle every time your income goes up. That's lifestyle creep.", category: 'mindset' },
  { tip: "The best time to invest was 10 years ago. The second best time is today.", category: 'investing' },
  { tip: "Set specific savings goals with deadlines. 'Save $2000 by December' beats 'save more money.'", category: 'practical' },
  { tip: "Use cash for discretionary spending. Physical money leaving your hand hurts more.", category: 'practical' },
  { tip: "Being rich is about how much you keep, not how much you make.", category: 'mindset' },
  { tip: "Dollar-cost averaging: Invest the same amount regularly regardless of market conditions.", category: 'investing' },
  { tip: "No one ever got rich from a coupon. Focus on the big wins (housing, transport, food).", category: 'mindset' },
];

export const WORKOUT_IDEAS = [
  "20 pushups during a commercial break",
  "10 minute walk after lunch — fresh air counts",
  "30 second plank while waiting for something",
  "Take the stairs today instead of the elevator",
  "5 minute stretch before bed",
  "Dance to one full song — no one's watching",
  "20 squats while brushing your teeth",
  "Walk and talk — take your next call on a walk",
  "10 jumping jacks right now. Just 10.",
  "Park farther away from the entrance today",
  "Do a wall sit during a loading screen",
  "Carry your groceries instead of using a cart",
  "Stand up and stretch every hour",
  "Try a 7-minute workout app — it's literally 7 minutes",
  "Challenge: no sitting for 30 minutes straight",
];

export function getDailyContent(date: string) {
  // Deterministic based on date so same content shows all day
  const seed = date.split('-').reduce((acc, n) => acc + parseInt(n), 0);
  const chessFact = CHESS_FACTS[seed % CHESS_FACTS.length];
  const savingTip = SAVING_TIPS[(seed * 7) % SAVING_TIPS.length];
  const workoutIdea = WORKOUT_IDEAS[(seed * 13) % WORKOUT_IDEAS.length];
  return { chessFact, savingTip, workoutIdea };
}
