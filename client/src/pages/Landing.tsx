import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Swords, Code, Trophy, Zap, Users, Target } from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      {/* Header */}
      <header className="border-b border-gray-700/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Swords className="h-8 w-8 text-primary" />
              <h1 className="text-2xl font-bold text-white">DSA Battle Royale</h1>
            </div>
            <Button 
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary hover:bg-primary/90"
            >
              Enter the Arena
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <Badge className="mb-6 bg-primary/20 text-primary border-primary/30">
            Real-Time Competitive Coding
          </Badge>
          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            Code, Battle, Conquer
          </h1>
          <p className="text-xl text-gray-300 mb-8 leading-relaxed">
            Enter the ultimate competitive coding arena where your DSA skills become weapons. 
            Battle opponents in real-time, solve problems to deal damage, and climb the global leaderboard.
          </p>
          <div className="flex justify-center space-x-4">
            <Button 
              size="lg" 
              onClick={() => window.location.href = '/api/login'}
              className="bg-primary hover:bg-primary/90 text-lg px-8 py-3"
            >
              <Swords className="mr-2 h-5 w-5" />
              Start Fighting
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className="border-gray-600 text-gray-200 hover:bg-gray-800 text-lg px-8 py-3"
            >
              <Trophy className="mr-2 h-5 w-5" />
              View Leaderboard
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-white mb-12">
            Battle Features
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
              <CardHeader>
                <Zap className="h-10 w-10 text-primary mb-2" />
                <CardTitle className="text-white">Real-Time Combat</CardTitle>
                <CardDescription>
                  Battle opponents live with health bars, damage mechanics, and instant feedback
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
              <CardHeader>
                <Code className="h-10 w-10 text-secondary mb-2" />
                <CardTitle className="text-white">Code Editor</CardTitle>
                <CardDescription>
                  Professional Monaco editor with syntax highlighting and multiple language support
                </CardDescription>
              </CardHeader>
            </Card>

            <Card className="bg-gray-800/50 border-gray-700 backdrop-blur-sm">
              <CardHeader>
                <Users className="h-10 w-10 text-success mb-2" />
                <CardTitle className="text-white">ELO Ranking</CardTitle>
                <CardDescription>
                  Competitive ranking system that matches you with players of similar skill level
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 px-6 bg-gray-800/30">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center text-white mb-12">
            How the Battle Works
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="bg-primary/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-primary">1</span>
              </div>
              <h3 className="font-semibold text-white mb-2">Join Queue</h3>
              <p className="text-gray-400 text-sm">Select difficulty and find an opponent</p>
            </div>
            <div className="text-center">
              <div className="bg-secondary/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl font-bold text-secondary">2</span>
              </div>
              <h3 className="font-semibold text-white mb-2">Solve Problems</h3>
              <p className="text-gray-400 text-sm">Write code to solve DSA challenges</p>
            </div>
            <div className="text-center">
              <div className="bg-warning/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Target className="h-8 w-8 text-warning" />
              </div>
              <h3 className="font-semibold text-white mb-2">Deal Damage</h3>
              <p className="text-gray-400 text-sm">Correct solutions attack your opponent</p>
            </div>
            <div className="text-center">
              <div className="bg-success/20 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Trophy className="h-8 w-8 text-success" />
              </div>
              <h3 className="font-semibold text-white mb-2">Victory</h3>
              <p className="text-gray-400 text-sm">Reduce opponent's health to zero to win</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-6">
            Ready to Test Your Skills?
          </h2>
          <p className="text-xl text-gray-300 mb-8">
            Join thousands of developers in the ultimate coding battle arena. 
            Prove your DSA mastery and climb to the top of the leaderboard.
          </p>
          <Button 
            size="lg" 
            onClick={() => window.location.href = '/api/login'}
            className="bg-gradient-to-r from-primary to-secondary hover:from-primary/90 hover:to-secondary/90 text-lg px-8 py-3"
          >
            <Swords className="mr-2 h-5 w-5" />
            Enter the Battle
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-700/50 py-8 px-6">
        <div className="max-w-7xl mx-auto text-center text-gray-400">
          <p>&copy; 2024 DSA Battle Royale. Test your coding skills in real-time combat.</p>
        </div>
      </footer>
    </div>
  );
}
