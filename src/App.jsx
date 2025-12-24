
import './App.css'
// QuizTotal.com - React Frontend Entry
// This is a simplified high-level React structure for the described application.
// Final production would separate components, styling, routing, and logic better.

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';

const teamColors = [
  '#FFC3A0', '#B5EAD7', '#C7CEEA', '#FFDAC1', '#E2F0CB', '#FFB7B2', '#D5AAFF', '#A1C6EA'
];

export default function QuizTotalApp() {
  const [quizTitle, setQuizTitle] = useState("My Quiz");
  const [teams, setTeams] = useState([]);
  const [teamColorsMap, setTeamColorsMap] = useState({});
  const [rounds, setRounds] = useState([]);
  const [scores, setScores] = useState({});
  const [teamInput, setTeamInput] = useState('');
  const [newRound, setNewRound] = useState('');
  const [useWeightedScoring, setUseWeightedScoring] = useState(false);
  const [weights, setWeights] = useState({});
  const [showResults, setShowResults] = useState(false);

  const addTeam = () => {
    if (teamInput.trim()) {
      const name = teamInput.trim();
      // deterministically assign color based on the new team's index
      setTeams((prevTeams) => {
        const newIndex = prevTeams.length; // zero-based index for the new team
        const color = teamColors[newIndex % teamColors.length];
        setTeamColorsMap((prevMap) => ({ ...prevMap, [name]: color }));
        return [...prevTeams, name];
      });
      setTeamInput('');
    }
  };

  const addRound = () => {
    if (newRound.trim()) {
      setRounds([...rounds, newRound.trim()]);
      setNewRound('');
    }
  };

  const updateScore = (team, round, value) => {
    setScores((prev) => ({
      ...prev,
      [team]: {
        ...prev[team],
        [round]: parseInt(value) || 0
      }
    }));
  };

  const updateWeight = (round, value) => {
    setWeights((prev) => ({
      ...prev,
      [round]: parseFloat(value) || 1
    }));
  };

  const getTotalScore = (team) => {
    return rounds.reduce((sum, round) => {
      const score = scores[team]?.[round] || 0;
      const weight = useWeightedScoring ? weights[round] || 1 : 1;
      return sum + score * weight;
    }, 0);
  };

  const leaderboard = [...teams].sort((a, b) => getTotalScore(b) - getTotalScore(a));

  const handleDownloadPDF = () => {
    const resultBlock = document.getElementById('results-section');
    if (resultBlock) {
      html2canvas(resultBlock).then((canvas) => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const imgProps = pdf.getImageProperties(imgData);
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        pdf.save(`${quizTitle}_results.pdf`);
      });
    }
  };

  useEffect(() => {
    if (showResults) {
      confetti({
        particleCount: 150,
        spread: 80,
        origin: { y: 0.6 },
      });
    }
  }, [showResults]);

  return (
    <div className="p-6 font-sans bg-[#fefaf6] min-h-screen text-gray-800">
      <div className="flex justify-between items-center mb-4">
        <span className="text-xl font-bold text-pink-500">QuizTotal 🧠</span>
        <Input
          className="text-3xl font-bold text-center max-w-xs mx-auto"
          value={quizTitle}
          onChange={(e) => setQuizTitle(e.target.value)}
        />
        <span></span>
      </div>

      {!showResults && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">Add Team</h3>
              <div className="flex gap-2">
                <Input value={teamInput} onChange={(e) => setTeamInput(e.target.value)} placeholder="Team name" />
                <Button onClick={addTeam}>Add</Button>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">Add Round</h3>
              <div className="flex gap-2">
                <Input value={newRound} onChange={(e) => setNewRound(e.target.value)} placeholder="Round name" />
                <Button onClick={addRound}>Add</Button>
              </div>
            </div>
          </div>

          <div className="my-4">
            <label className="flex items-center gap-2">
              <Switch checked={useWeightedScoring} onCheckedChange={setUseWeightedScoring} />
              Use weighted scoring
            </label>
          </div>

          {rounds.length > 0 && teams.length > 0 && (
            <div className="overflow-x-auto">
              <table className="min-w-full text-center bg-white rounded-xl shadow">
                <thead>
                  <tr>
                    <th className="p-2">Team</th>
                    {rounds.map((round) => (
                      <th key={round} className="p-2">{round}</th>
                    ))}
                    <th className="p-2">Total</th>
                  </tr>
                  {useWeightedScoring && (
                    <tr className="bg-gray-100">
                      <td>Weights</td>
                      {rounds.map((round) => (
                        <td key={round}>
                          <Input
                            className="w-16 text-sm"
                            type="number"
                            value={weights[round] || ''}
                            onChange={(e) => updateWeight(round, e.target.value)}
                          />
                        </td>
                      ))}
                      <td></td>
                    </tr>
                  )}
                </thead>
                <tbody>
                  {teams.map((team) => (
                    <tr key={team}>
                      <td className="p-2 font-semibold" style={{ backgroundColor: teamColorsMap[team] }}>{team}</td>
                      {rounds.map((round) => (
                        <td key={round} className="p-2">
                          <Input
                            className="w-16"
                            type="number"
                            value={scores[team]?.[round] || ''}
                            onChange={(e) => updateScore(team, round, e.target.value)}
                          />
                        </td>
                      ))}
                      <td className="p-2 font-bold">{getTotalScore(team)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {teams.length > 0 && (
            <motion.section layout className="mt-10 bg-white rounded-2xl shadow-lg p-6">
              <h2 className="text-2xl font-bold mb-4">Live Leaderboard 🔥</h2>
              <ul className="space-y-3">
                {leaderboard.map((team, index) => (
                  <motion.li
                    layout
                    key={team}
                    className="flex justify-between items-center bg-[#f8f1fa] rounded-xl px-4 py-2 text-lg"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    <span className="flex items-center gap-2">
                      <span
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: teamColorsMap[team] }}
                      ></span>
                      #{index + 1} {team}
                    </span>
                    <span>{getTotalScore(team)} pts</span>
                  </motion.li>
                ))}
              </ul>
              <div className="text-center mt-6">
                <Button onClick={() => setShowResults(true)}>View Final Results</Button>
              </div>
            </motion.section>
          )}
        </>
      )}

      <AnimatePresence>
        {showResults && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="z-50 bg-white items-center justify-center text-center p-8"
          >
            <motion.h2
              className="text-4xl font-bold mb-4"
              initial={{ y: -20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.5 }}
            >
              🏆 Final Results
            </motion.h2>
            <div id="results-section" className="w-full max-w-md">
              <ul className="space-y-4">
                {leaderboard.map((team, index) => (
                  <motion.li
                    key={team}
                    className="flex justify-between items-center text-lg px-6 py-3 rounded-xl shadow-md"
                    style={{ backgroundColor: teamColorsMap[team] }}
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.2 }}
                  >
                    <span>#{index + 1} {team}</span>
                    <span>{getTotalScore(team)} pts</span>
                  </motion.li>
                ))}
              </ul>
            </div>
            <div className="mt-6 flex flex-col gap-2">
              <Button onClick={handleDownloadPDF}>Download Results PDF</Button>
              <Button variant="secondary" onClick={() => setShowResults(false)}>
                Back to Edit
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
