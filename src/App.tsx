import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChefHat, Sparkles, Copy, Download, RefreshCw, Check } from 'lucide-react';
import { Button } from './components/ui/button';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Select } from './components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from './components/ui/card';
import { Badge } from './components/ui/badge';
import { generateMealPlan } from './lib/gemini';

// Types
interface Meal {
  name: string;
  ingredients: string[];
  steps: string[];
  cost: string;
  time: string;
}

interface MealPlan {
  breakfast: Meal;
  lunch: Meal;
  dinner: Meal;
  groceryList: string[];
  substitutions: string[];
  budgetAnalysis: {
    status: string;
    message: string;
  };
}

const loadingMessages = [
  "Preparing your breakfast...",
  "Finding fresh ingredients...",
  "Calculating the budget...",
  "Designing your dinner...",
  "Adding some magic...",
];

function App() {
  const [budget, setBudget] = useState('₹500');
  const [diet, setDiet] = useState('No Preference');
  const [time, setTime] = useState('30 minutes');
  const [ingredientInput, setIngredientInput] = useState('');
  const [ingredients, setIngredients] = useState<string[]>([]);

  const [loading, setLoading] = useState(false);
  const [loadingMessageIdx, setLoadingMessageIdx] = useState(0);
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  React.useEffect(() => {
    let interval: number;
    if (loading) {
      interval = window.setInterval(() => {
        setLoadingMessageIdx((prev) => (prev + 1) % loadingMessages.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [loading]);

  const handleAddIngredient = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && ingredientInput.trim()) {
      e.preventDefault();
      if (!ingredients.includes(ingredientInput.trim())) {
        setIngredients([...ingredients, ingredientInput.trim()]);
      }
      setIngredientInput('');
    }
  };

  const handleRemoveIngredient = (ing: string) => {
    setIngredients(ingredients.filter((i) => i !== ing));
  };

  const handleAutofill = () => {
    setBudget('₹800');
    setDiet('High Protein');
    setTime('45 minutes');
    setIngredients(['Chicken', 'Eggs', 'Rice', 'Broccoli', 'Onions']);
  };

  const handleGenerate = async () => {
    if (!budget) {
      setError("Please enter a budget.");
      return;
    }
    setError(null);
    setLoading(true);
    setMealPlan(null);
    setLoadingMessageIdx(0);

    try {
      const plan = await generateMealPlan({ budget, diet, time, ingredients });
      setMealPlan(plan);
    } catch (err: any) {
      setError(err.message || "Failed to generate plan.");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (!mealPlan) return;
    const text = JSON.stringify(mealPlan, null, 2);
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadAsText = () => {
    if (!mealPlan) return;
    const text = `MealMap AI Plan\n\nBreakfast: ${mealPlan.breakfast.name}\nLunch: ${mealPlan.lunch.name}\nDinner: ${mealPlan.dinner.name}`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'meal-plan.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen pb-20 overflow-hidden relative">
      {/* Background elements */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-secondary/20 blur-[120px] pointer-events-none" />

      <main className="container mx-auto px-4 pt-12 max-w-5xl relative z-10">
        <header className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center justify-center gap-3 mb-4"
          >
            <div className="p-3 bg-white/5 rounded-2xl border border-white/10 shadow-xl backdrop-blur-sm">
              <ChefHat className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
              MealMap AI
            </h1>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-lg text-muted-foreground max-w-lg mx-auto"
          >
            Generate personalized meals, grocery lists and budget-friendly cooking plans using AI.
          </motion.p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Input Form Column */}
          <motion.div
            className="lg:col-span-4 space-y-6"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex justify-between items-center">
                  <span>Your Preferences</span>
                  <Button variant="outline" size="sm" onClick={handleAutofill} className="h-7 text-xs px-2 border-white/10 bg-white/5 hover:bg-white/10">
                    Autofill
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="budget">Budget</Label>
                  <Input
                    id="budget"
                    placeholder="e.g. ₹500"
                    value={budget}
                    onChange={(e) => setBudget(e.target.value)}
                    className="bg-black/20 border-white/10"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="diet">Diet Type</Label>
                  <Select id="diet" value={diet} onChange={(e) => setDiet(e.target.value)}>
                    <option value="No Preference">No Preference</option>
                    <option value="Vegetarian">Vegetarian</option>
                    <option value="Vegan">Vegan</option>
                    <option value="High Protein">High Protein</option>
                    <option value="Keto">Keto</option>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="time">Cooking Time Available</Label>
                  <Select id="time" value={time} onChange={(e) => setTime(e.target.value)}>
                    <option value="15 minutes">15 minutes</option>
                    <option value="30 minutes">30 minutes</option>
                    <option value="45 minutes">45 minutes</option>
                    <option value="60+ minutes">60+ minutes</option>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ingredients">Available Ingredients</Label>
                  <Input
                    id="ingredients"
                    placeholder="Type and press Enter"
                    value={ingredientInput}
                    onChange={(e) => setIngredientInput(e.target.value)}
                    onKeyDown={handleAddIngredient}
                    className="bg-black/20 border-white/10"
                  />
                  <div className="flex flex-wrap gap-2 pt-2">
                    <AnimatePresence>
                      {ingredients.map((ing) => (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.8 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.8 }}
                          key={ing}
                        >
                          <Badge
                            variant="secondary"
                            className="cursor-pointer hover:bg-destructive hover:text-destructive-foreground"
                            onClick={() => handleRemoveIngredient(ing)}
                          >
                            {ing} &times;
                          </Badge>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>
                </div>

                {error && (
                  <p className="text-sm text-destructive font-medium pt-2">{error}</p>
                )}

                <Button
                  onClick={handleGenerate}
                  disabled={loading}
                  className="w-full mt-4 bg-gradient-to-r from-primary to-secondary hover:opacity-90 transition-opacity"
                >
                  {loading ? (
                    <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4 mr-2" />
                  )}
                  {loading ? "Generating..." : "Generate My Plan"}
                </Button>
              </CardContent>
            </Card>
          </motion.div>

          {/* Results Column */}
          <div className="lg:col-span-8 min-h-[400px]">
            <AnimatePresence mode="wait">
              {loading && (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-full flex flex-col items-center justify-center space-y-6 bg-white/5 border border-white/10 rounded-xl p-12 backdrop-blur-sm"
                >
                  <div className="relative w-24 h-24">
                    <div className="absolute inset-0 border-t-2 border-primary rounded-full animate-spin"></div>
                    <div className="absolute inset-2 border-t-2 border-secondary rounded-full animate-spin" style={{ animationDirection: 'reverse', animationDuration: '1.5s' }}></div>
                    <ChefHat className="absolute inset-0 m-auto w-8 h-8 text-white/50 animate-pulse" />
                  </div>
                  <motion.p
                    key={loadingMessageIdx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="text-xl font-medium text-white/80"
                  >
                    {loadingMessages[loadingMessageIdx]}
                  </motion.p>
                </motion.div>
              )}

              {!loading && !mealPlan && !error && (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center space-y-4 p-12 bg-white/5 border border-white/10 rounded-xl border-dashed"
                >
                  <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center">
                    <Sparkles className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium text-white/90">No Plan Generated Yet</h3>
                    <p className="text-muted-foreground max-w-sm mt-1">
                      Enter your budget, preferences, and available ingredients to magically generate your daily meals.
                    </p>
                  </div>
                </motion.div>
              )}

              {!loading && mealPlan && (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4 bg-white/5 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                    <div className="flex items-center gap-2">
                      <Badge variant={mealPlan.budgetAnalysis?.status === 'Over Budget' ? 'destructive' : 'default'} className="bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30">
                        {mealPlan.budgetAnalysis?.status || "On Budget"}
                      </Badge>
                      <span className="text-sm text-white/70">{mealPlan.budgetAnalysis?.message}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={copyToClipboard} className="h-8 border-white/10 bg-white/5">
                        {copied ? <Check className="w-4 h-4 mr-2 text-green-400" /> : <Copy className="w-4 h-4 mr-2" />}
                        Copy
                      </Button>
                      <Button variant="outline" size="sm" onClick={downloadAsText} className="h-8 border-white/10 bg-white/5">
                        <Download className="w-4 h-4 mr-2" /> Download
                      </Button>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <MealCard title="Breakfast" meal={mealPlan.breakfast} delay={0.1} />
                    <MealCard title="Lunch" meal={mealPlan.lunch} delay={0.2} />
                    <MealCard title="Dinner" meal={mealPlan.dinner} delay={0.3} className="md:col-span-2" />
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <Card className="glass-card">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">🛒 Grocery List</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {mealPlan.groceryList?.map((item, i) => (
                            <li key={i} className="flex items-center gap-2 text-sm text-white/80">
                              <div className="w-1.5 h-1.5 rounded-full bg-primary/50" />
                              {item}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>

                    <Card className="glass-card">
                      <CardHeader>
                        <CardTitle className="text-lg flex items-center gap-2">🔄 Substitutions</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2">
                          {mealPlan.substitutions?.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-white/80">
                              <RefreshCw className="w-4 h-4 text-secondary/70 shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    </Card>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}

function MealCard({ title, meal, delay, className }: { title: string; meal: Meal; delay: number; className?: string }) {
  if (!meal) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className={className}
    >
      <Card className="glass-card h-full flex flex-col hover:border-primary/50 transition-colors">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-start mb-2">
            <Badge variant="outline" className="border-primary/30 text-primary-foreground">{title}</Badge>
            <div className="flex gap-2">
              <Badge variant="secondary" className="bg-white/10">{meal.time}</Badge>
              <Badge variant="secondary" className="bg-white/10">{meal.cost}</Badge>
            </div>
          </div>
          <CardTitle className="text-xl">{meal.name}</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-white/90 mb-2">Ingredients</h4>
            <div className="flex flex-wrap gap-1.5">
              {meal.ingredients?.map((ing, i) => (
                <span key={i} className="text-xs px-2 py-1 rounded-md bg-black/30 border border-white/5 text-white/70">
                  {ing}
                </span>
              ))}
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-white/90 mb-2">Steps</h4>
            <ol className="list-decimal list-inside space-y-1">
              {meal.steps?.map((step, i) => (
                <li key={i} className="text-sm text-white/70 pl-1">{step}</li>
              ))}
            </ol>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default App;
