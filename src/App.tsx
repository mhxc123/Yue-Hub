import React, { Suspense, lazy } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { Dashboard } from './components/Dashboard';
import { MiniPlayerBar } from './components/MiniPlayerBar';
import { CommandPalette } from './components/CommandPalette';
import { LiquidFab } from './components/motion/LiquidFab';

// Code-split all 150 modules via React.lazy for blazing-fast initial page load
const MODULE_MAP: Record<string, React.LazyExoticComponent<React.ComponentType>> = {
  // 52 Classic Games
  'game-2048': lazy(() => import('./modules/games/Game2048').then((m) => ({ default: m.Game2048 }))),
  'game-snake': lazy(() => import('./modules/games/GameSnake').then((m) => ({ default: m.GameSnake }))),
  'game-minesweeper': lazy(() => import('./modules/games/GameMinesweeper').then((m) => ({ default: m.GameMinesweeper }))),
  'game-tetris': lazy(() => import('./modules/games/GameTetris').then((m) => ({ default: m.GameTetris }))),
  'game-chinesechess': lazy(() => import('./modules/games/GameChineseChess').then((m) => ({ default: m.GameChineseChess }))),
  'game-gomoku': lazy(() => import('./modules/games/GameGomoku').then((m) => ({ default: m.GameGomoku }))),
  'game-reversi': lazy(() => import('./modules/games/GameReversi').then((m) => ({ default: m.GameReversi }))),
  'game-connect4': lazy(() => import('./modules/games/GameConnect4').then((m) => ({ default: m.GameConnect4 }))),
  'game-blackjack': lazy(() => import('./modules/games/GameBlackjack').then((m) => ({ default: m.GameBlackjack }))),
  'game-24points': lazy(() => import('./modules/games/Game24Points').then((m) => ({ default: m.Game24Points }))),
  'game-typing': lazy(() => import('./modules/games/GameTyping').then((m) => ({ default: m.GameTyping }))),
  'game-shooter': lazy(() => import('./modules/games/GameSpaceShooter').then((m) => ({ default: m.GameSpaceShooter }))),
  'game-puzzle15': lazy(() => import('./modules/games/GamePuzzle15').then((m) => ({ default: m.GamePuzzle15 }))),
  'game-memory': lazy(() => import('./modules/games/GameMemory').then((m) => ({ default: m.GameMemory }))),
  'game-reaction': lazy(() => import('./modules/games/GameReaction').then((m) => ({ default: m.GameReaction }))),
  'game-sudoku': lazy(() => import('./modules/games/GameSudoku').then((m) => ({ default: m.GameSudoku }))),
  'game-breakout': lazy(() => import('./modules/games/GameBreakout').then((m) => ({ default: m.GameBreakout }))),
  'game-dino': lazy(() => import('./modules/games/GameDino').then((m) => ({ default: m.GameDino }))),
  'game-wordle': lazy(() => import('./modules/games/GameWordle').then((m) => ({ default: m.GameWordle }))),
  'game-zenpop': lazy(() => import('./modules/games/GameZenPop').then((m) => ({ default: m.GameZenPop }))),
  'game-cube': lazy(() => import('./modules/games/GameCubeTimer').then((m) => ({ default: m.GameCubeTimer }))),
  'game-idiom': lazy(() => import('./modules/games/GameIdiomChain').then((m) => ({ default: m.GameIdiomChain }))),
  'game-tictactoe': lazy(() => import('./modules/games/GameTicTacToe').then((m) => ({ default: m.GameTicTacToe }))),
  'game-colortest': lazy(() => import('./modules/games/GameColorTest').then((m) => ({ default: m.GameColorTest }))),
  'game-life': lazy(() => import('./modules/games/GameLife').then((m) => ({ default: m.GameLife }))),
  'game-simon': lazy(() => import('./modules/games/GameSimon').then((m) => ({ default: m.GameSimon }))),
  'game-pong': lazy(() => import('./modules/games/GamePong').then((m) => ({ default: m.GamePong }))),
  'game-schulte': lazy(() => import('./modules/games/GameSchulte').then((m) => ({ default: m.GameSchulte }))),
  'game-1a2b': lazy(() => import('./modules/games/GameBullsCows').then((m) => ({ default: m.GameBullsCows }))),
  'game-flappy': lazy(() => import('./modules/games/GameFlappy').then((m) => ({ default: m.GameFlappy }))),
  'game-mole': lazy(() => import('./modules/games/GameWhackMole').then((m) => ({ default: m.GameWhackMole }))),
  'game-lightsout': lazy(() => import('./modules/games/GameLightsOut').then((m) => ({ default: m.GameLightsOut }))),
  'game-hanoi': lazy(() => import('./modules/games/GameHanoi').then((m) => ({ default: m.GameHanoi }))),
  'game-nummem': lazy(() => import('./modules/games/GameNumMemory').then((m) => ({ default: m.GameNumMemory }))),
  'game-hangman': lazy(() => import('./modules/games/GameHangman').then((m) => ({ default: m.GameHangman }))),
  'game-mathblitz': lazy(() => import('./modules/games/GameMathBlitz').then((m) => ({ default: m.GameMathBlitz }))),
  'game-match3': lazy(() => import('./modules/games/GameMatch3').then((m) => ({ default: m.GameMatch3 }))),
  'game-stroop': lazy(() => import('./modules/games/GameStroop').then((m) => ({ default: m.GameStroop }))),
  'game-nim': lazy(() => import('./modules/games/GameNim').then((m) => ({ default: m.GameNim }))),
  'game-nonogram': lazy(() => import('./modules/games/GameNonogram').then((m) => ({ default: m.GameNonogram }))),
  'game-flood': lazy(() => import('./modules/games/GameFloodFill').then((m) => ({ default: m.GameFloodFill }))),
  'game-sokoban': lazy(() => import('./modules/games/GameSokoban').then((m) => ({ default: m.GameSokoban }))),
  'game-wordrain': lazy(() => import('./modules/games/GameWordRain').then((m) => ({ default: m.GameWordRain }))),
  'game-dots': lazy(() => import('./modules/games/GameDotsBoxes').then((m) => ({ default: m.GameDotsBoxes }))),
  'game-mastermind': lazy(() => import('./modules/games/GameMastermind').then((m) => ({ default: m.GameMastermind }))),
  'game-aim': lazy(() => import('./modules/games/GameAimTrainer').then((m) => ({ default: m.GameAimTrainer }))),
  'game-peg': lazy(() => import('./modules/games/GamePegSolitaire').then((m) => ({ default: m.GamePegSolitaire }))),
  'game-maze': lazy(() => import('./modules/games/GameMaze').then((m) => ({ default: m.GameMaze }))),
  'game-tilematch': lazy(() => import('./modules/games/GameTileMatch').then((m) => ({ default: m.GameTileMatch }))),
  'game-rps': lazy(() => import('./modules/games/GameRpsAi').then((m) => ({ default: m.GameRpsAi }))),
  'game-stack': lazy(() => import('./modules/games/GameTowerStack').then((m) => ({ default: m.GameTowerStack }))),
  'game-crossmath': lazy(() => import('./modules/games/GameCrossMath').then((m) => ({ default: m.GameCrossMath }))),

  // 41 Utility Tools
  'tool-calculator': lazy(() => import('./modules/tools/ToolCalculator').then((m) => ({ default: m.ToolCalculator }))),
  'tool-pdf': lazy(() => import('./modules/tools/ToolPdfStudio').then((m) => ({ default: m.ToolPdfStudio }))),
  'tool-img-dewmk': lazy(() => import('./modules/tools/ToolImageDewmk').then((m) => ({ default: m.ToolImageDewmk }))),
  'tool-vid-dewmk': lazy(() => import('./modules/tools/ToolVideoDewmk').then((m) => ({ default: m.ToolVideoDewmk }))),
  'tool-chart': lazy(() => import('./modules/tools/ToolChartStudio').then((m) => ({ default: m.ToolChartStudio }))),
  'tool-mindmap': lazy(() => import('./modules/tools/ToolMindMap').then((m) => ({ default: m.ToolMindMap }))),
  'tool-diff-regex': lazy(() => import('./modules/tools/ToolCodeDiffRegex').then((m) => ({ default: m.ToolCodeDiffRegex }))),
  'tool-recorder': lazy(() => import('./modules/tools/ToolRecorder').then((m) => ({ default: m.ToolRecorder }))),
  'tool-latex-table': lazy(() => import('./modules/tools/ToolLatexTable').then((m) => ({ default: m.ToolLatexTable }))),
  'tool-image': lazy(() => import('./modules/tools/ToolImageStudio').then((m) => ({ default: m.ToolImageStudio }))),
  'tool-text-qr': lazy(() => import('./modules/tools/ToolTextQr').then((m) => ({ default: m.ToolTextQr }))),
  'tool-music': lazy(() => import('./modules/tools/ToolMusicPlayer').then((m) => ({ default: m.ToolMusicPlayer }))),
  'tool-whitenoise': lazy(() => import('./modules/tools/ToolWhiteNoise').then((m) => ({ default: m.ToolWhiteNoise }))),
  'tool-color': lazy(() => import('./modules/tools/ToolColorStudio').then((m) => ({ default: m.ToolColorStudio }))),
  'tool-whiteboard': lazy(() => import('./modules/tools/ToolWhiteboard').then((m) => ({ default: m.ToolWhiteboard }))),
  'tool-password': lazy(() => import('./modules/tools/ToolPasswordCrypto').then((m) => ({ default: m.ToolPasswordCrypto }))),
  'tool-piano': lazy(() => import('./modules/tools/ToolPianoMetronome').then((m) => ({ default: m.ToolPianoMetronome }))),
  'tool-img-grid': lazy(() => import('./modules/tools/ToolImageGrid').then((m) => ({ default: m.ToolImageGrid }))),
  'tool-tts': lazy(() => import('./modules/tools/ToolTtsStudio').then((m) => ({ default: m.ToolTtsStudio }))),
  'tool-timecron': lazy(() => import('./modules/tools/ToolTimeCron').then((m) => ({ default: m.ToolTimeCron }))),
  'tool-matrix': lazy(() => import('./modules/tools/ToolMatrixCalc').then((m) => ({ default: m.ToolMatrixCalc }))),
  'tool-ascii': lazy(() => import('./modules/tools/ToolAsciiArt').then((m) => ({ default: m.ToolAsciiArt }))),
  'tool-avatar': lazy(() => import('./modules/tools/ToolAvatarGen').then((m) => ({ default: m.ToolAvatarGen }))),
  'tool-vid-frames': lazy(() => import('./modules/tools/ToolVideoFrames').then((m) => ({ default: m.ToolVideoFrames }))),
  'tool-csv': lazy(() => import('./modules/tools/ToolCsvStudio').then((m) => ({ default: m.ToolCsvStudio }))),
  'tool-stem': lazy(() => import('./modules/tools/ToolStemRef').then((m) => ({ default: m.ToolStemRef }))),
  'tool-stopwatch': lazy(() => import('./modules/tools/ToolStopwatch').then((m) => ({ default: m.ToolStopwatch }))),
  'tool-screentest': lazy(() => import('./modules/tools/ToolScreenTest').then((m) => ({ default: m.ToolScreenTest }))),
  'tool-devmock': lazy(() => import('./modules/tools/ToolDevMock').then((m) => ({ default: m.ToolDevMock }))),
  'tool-json-yaml': lazy(() => import('./modules/tools/ToolJsonYaml').then((m) => ({ default: m.ToolJsonYaml }))),
  'tool-md-notes': lazy(() => import('./modules/tools/ToolMarkdownNotes').then((m) => ({ default: m.ToolMarkdownNotes }))),
  'tool-jwt-hash': lazy(() => import('./modules/tools/ToolJwtHash').then((m) => ({ default: m.ToolJwtHash }))),
  'tool-badge': lazy(() => import('./modules/tools/ToolBadgeGen').then((m) => ({ default: m.ToolBadgeGen }))),
  'tool-mockup': lazy(() => import('./modules/tools/ToolMockupFrame').then((m) => ({ default: m.ToolMockupFrame }))),
  'tool-datecalc': lazy(() => import('./modules/tools/ToolDateCalc').then((m) => ({ default: m.ToolDateCalc }))),
  'tool-loan': lazy(() => import('./modules/tools/ToolLoanCalc').then((m) => ({ default: m.ToolLoanCalc }))),
  'tool-css-box': lazy(() => import('./modules/tools/ToolCssShadow').then((m) => ({ default: m.ToolCssShadow }))),
  'tool-textclean': lazy(() => import('./modules/tools/ToolTextClean').then((m) => ({ default: m.ToolTextClean }))),
  'tool-rmb': lazy(() => import('./modules/tools/ToolInvoiceTax').then((m) => ({ default: m.ToolInvoiceTax }))),
  'tool-aspect': lazy(() => import('./modules/tools/ToolAspectRatio').then((m) => ({ default: m.ToolAspectRatio }))),
  'tool-barcode': lazy(() => import('./modules/tools/ToolBarcodeGen').then((m) => ({ default: m.ToolBarcodeGen }))),

  // 57 Campus Tools
  'campus-gpa': lazy(() => import('./modules/campus/CampusGpa').then((m) => ({ default: m.CampusGpa }))),
  'campus-fitness': lazy(() => import('./modules/campus/CampusFitness').then((m) => ({ default: m.CampusFitness }))),
  'campus-habits': lazy(() => import('./modules/campus/CampusHabits').then((m) => ({ default: m.CampusHabits }))),
  'campus-vocab': lazy(() => import('./modules/campus/CampusVocab').then((m) => ({ default: m.CampusVocab }))),
  'campus-bookmarks': lazy(() => import('./modules/campus/CampusBookmarks').then((m) => ({ default: m.CampusBookmarks }))),
  'campus-pomodoro': lazy(() => import('./modules/campus/CampusPomodoro').then((m) => ({ default: m.CampusPomodoro }))),
  'campus-matrix': lazy(() => import('./modules/campus/CampusMatrix').then((m) => ({ default: m.CampusMatrix }))),
  'campus-decision': lazy(() => import('./modules/campus/CampusDecision').then((m) => ({ default: m.CampusDecision }))),
  'campus-aa': lazy(() => import('./modules/campus/CampusAaSplit').then((m) => ({ default: m.CampusAaSplit }))),
  'campus-countdown': lazy(() => import('./modules/campus/CampusCountdown').then((m) => ({ default: m.CampusCountdown }))),
  'campus-citation': lazy(() => import('./modules/campus/CampusCitation').then((m) => ({ default: m.CampusCitation }))),
  'campus-resume': lazy(() => import('./modules/campus/CampusResumeSchedule').then((m) => ({ default: m.CampusResumeSchedule }))),
  'campus-budget': lazy(() => import('./modules/campus/CampusBudget').then((m) => ({ default: m.CampusBudget }))),
  'campus-paper': lazy(() => import('./modules/campus/CampusPaperHelper').then((m) => ({ default: m.CampusPaperHelper }))),
  'campus-checklist': lazy(() => import('./modules/campus/CampusChecklist').then((m) => ({ default: m.CampusChecklist }))),
  'campus-eval': lazy(() => import('./modules/campus/CampusEval').then((m) => ({ default: m.CampusEval }))),
  'campus-salary': lazy(() => import('./modules/campus/CampusSalary').then((m) => ({ default: m.CampusSalary }))),
  'campus-sleep': lazy(() => import('./modules/campus/CampusSleep').then((m) => ({ default: m.CampusSleep }))),
  'campus-luckydraw': lazy(() => import('./modules/campus/CampusLuckyDraw').then((m) => ({ default: m.CampusLuckyDraw }))),
  'campus-teleprompter': lazy(() => import('./modules/campus/CampusTeleprompter').then((m) => ({ default: m.CampusTeleprompter }))),
  'campus-dorm': lazy(() => import('./modules/campus/CampusDormUtility').then((m) => ({ default: m.CampusDormUtility }))),
  'campus-credits': lazy(() => import('./modules/campus/CampusCredits').then((m) => ({ default: m.CampusCredits }))),
  'campus-ppt': lazy(() => import('./modules/campus/CampusPptGuide').then((m) => ({ default: m.CampusPptGuide }))),
  'campus-cet': lazy(() => import('./modules/campus/CampusCetScore').then((m) => ({ default: m.CampusCetScore }))),
  'campus-health': lazy(() => import('./modules/campus/CampusHealth').then((m) => ({ default: m.CampusHealth }))),
  'campus-flashcards': lazy(() => import('./modules/campus/CampusFlashcards').then((m) => ({ default: m.CampusFlashcards }))),
  'campus-studyroom': lazy(() => import('./modules/campus/CampusStudyRoom').then((m) => ({ default: m.CampusStudyRoom }))),
  'campus-meeting': lazy(() => import('./modules/campus/CampusMeetingNotes').then((m) => ({ default: m.CampusMeetingNotes }))),
  'campus-examplan': lazy(() => import('./modules/campus/CampusExamPlan').then((m) => ({ default: m.CampusExamPlan }))),
  'campus-writingdict': lazy(() => import('./modules/campus/CampusWritingDict').then((m) => ({ default: m.CampusWritingDict }))),
  'campus-borrow': lazy(() => import('./modules/campus/CampusBorrowLog').then((m) => ({ default: m.CampusBorrowLog }))),
  'campus-interview': lazy(() => import('./modules/campus/CampusInterview').then((m) => ({ default: m.CampusInterview }))),
  'campus-dormrule': lazy(() => import('./modules/campus/CampusDormRule').then((m) => ({ default: m.CampusDormRule }))),
  'campus-finalneed': lazy(() => import('./modules/campus/CampusFinalNeed').then((m) => ({ default: m.CampusFinalNeed }))),
  'campus-thesischeck': lazy(() => import('./modules/campus/CampusThesisCheck').then((m) => ({ default: m.CampusThesisCheck }))),
  'campus-activity': lazy(() => import('./modules/campus/CampusClubBudget').then((m) => ({ default: m.CampusClubBudget }))),
  'campus-dictation': lazy(() => import('./modules/campus/CampusDictation').then((m) => ({ default: m.CampusDictation }))),
  'campus-kaoyan': lazy(() => import('./modules/campus/CampusKaoyanScore').then((m) => ({ default: m.CampusKaoyanScore }))),
  'campus-baoyan': lazy(() => import('./modules/campus/CampusBaoyanEval').then((m) => ({ default: m.CampusBaoyanEval }))),
  'campus-courseeval': lazy(() => import('./modules/campus/CampusCourseReview').then((m) => ({ default: m.CampusCourseReview }))),
  'campus-errorbook': lazy(() => import('./modules/campus/CampusErrorBook').then((m) => ({ default: m.CampusErrorBook }))),
  'campus-weeklyplan': lazy(() => import('./modules/campus/CampusWeeklyPlan').then((m) => ({ default: m.CampusWeeklyPlan }))),
  'campus-contest': lazy(() => import('./modules/campus/CampusCompCalendar').then((m) => ({ default: m.CampusCompCalendar }))),
  'campus-email': lazy(() => import('./modules/campus/CampusEmailTemplate').then((m) => ({ default: m.CampusEmailTemplate }))),
  'campus-teamwork': lazy(() => import('./modules/campus/CampusTeamRoles').then((m) => ({ default: m.CampusTeamRoles }))),
  'campus-lablog': lazy(() => import('./modules/campus/CampusLabLog').then((m) => ({ default: m.CampusLabLog }))),
  'campus-sample': lazy(() => import('./modules/campus/CampusSurveyCalc').then((m) => ({ default: m.CampusSurveyCalc }))),
  'campus-parttime': lazy(() => import('./modules/campus/CampusPartTime').then((m) => ({ default: m.CampusPartTime }))),
  'campus-secondhand': lazy(() => import('./modules/campus/CampusSecondhand').then((m) => ({ default: m.CampusSecondhand }))),
  'campus-pickup': lazy(() => import('./modules/campus/CampusPickup').then((m) => ({ default: m.CampusPickup }))),
  'campus-laundry': lazy(() => import('./modules/campus/CampusLaundryTimer').then((m) => ({ default: m.CampusLaundryTimer }))),
  'campus-trip': lazy(() => import('./modules/campus/CampusTripCard').then((m) => ({ default: m.CampusTripCard }))),
  'campus-offercompare': lazy(() => import('./modules/campus/CampusOfferCompare').then((m) => ({ default: m.CampusOfferCompare }))),
  'campus-certs': lazy(() => import('./modules/campus/CampusCertGuide').then((m) => ({ default: m.CampusCertGuide }))),
  'campus-mood': lazy(() => import('./modules/campus/CampusMoodJournal').then((m) => ({ default: m.CampusMoodJournal }))),
  'campus-breathe': lazy(() => import('./modules/campus/CampusBreathe').then((m) => ({ default: m.CampusBreathe }))),
  'campus-gradmemo': lazy(() => import('./modules/campus/CampusGradMemo').then((m) => ({ default: m.CampusGradMemo }))),
};

const ModuleSkeleton: React.FC = () => (
  <div className="max-w-5xl mx-auto space-y-5 animate-pulse py-4">
    <div className="flex items-center gap-3">
      <div className="w-11 h-11 rounded-2xl bg-zinc-200/80 dark:bg-zinc-800" />
      <div className="space-y-2 flex-1 max-w-xs">
        <div className="h-4 rounded-md bg-zinc-200/80 dark:bg-zinc-800 w-2/3" />
        <div className="h-3 rounded-md bg-zinc-200/60 dark:bg-zinc-800/70 w-1/2" />
      </div>
    </div>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="h-36 rounded-2xl bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800" />
      <div className="h-36 rounded-2xl bg-zinc-200/70 dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800 md:col-span-2" />
    </div>
    <div className="h-64 rounded-2xl bg-zinc-200/60 dark:bg-zinc-900 border border-zinc-200/60 dark:border-zinc-800" />
  </div>
);

const MainShell: React.FC = () => {
  const { activeModule } = useApp();
  const LazyComp = activeModule === 'home' ? null : MODULE_MAP[activeModule];

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <TopBar />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {LazyComp ? (
            <div key={activeModule} className="yue-page-enter">
              <Suspense fallback={<ModuleSkeleton />}>
                <LazyComp />
              </Suspense>
            </div>
          ) : (
            <div key="home" className="yue-page-enter">
              <Dashboard />
            </div>
          )}
        </main>
      </div>
      <MiniPlayerBar />
      <CommandPalette />
      <LiquidFab />
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainShell />
    </AppProvider>
  );
}
