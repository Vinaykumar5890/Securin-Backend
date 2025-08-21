require('dotenv').config()   
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = 3000
const MONGOURL = 'mongodb+srv://vinayyadav:Kb4uPwPmjx2ShOzn@cluster0.fv2hjsb.mongodb.net/recipes_db?retryWrites=true&w=majority&appName=Cluster0'

// Connect to MongoDB
mongoose
  .connect( MONGOURL,{useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log('MongoDB Connected Successfully 🎉'))
  .catch(err => console.error('MongoDB Connection Failed ❌', err));

// Define the Mongoose Schema
const recipeSchema = new mongoose.Schema({
  Contient: String,
  Country_State: String,
  cuisine: String,
  title: String,
  URL: String,
  rating: Number,
  total_time: Number,
  prep_time: Number,
  cook_time: Number,
  description: String,
  ingredients: [String],
  instructions: [String],
  nutrients: {
    calories: Number,
    carbohydrateContent: String,
    cholesterolContent: String,
    fiberContent: String,
    proteinContent: String,
    saturatedFatContent: String,
    sodiumContent: String,
    sugarContent: String,
    fatContent: String,
    unsaturatedFatContent: String,
  },
  serves: String,
});

const Recipe = mongoose.model('Recipe', recipeSchema, 'recipes_collection');

// Middleware
app.use(express.json());
app.use(cors({ origin: '*' }));

// Route to import data (one-time use)
app.get('/api/import-data', async (req, res) => {
  try {
    const rawData = fs.readFileSync('us_recipes.json');
    const recipesData = JSON.parse(rawData);
    const recipesToInsert = Object.values(recipesData).map(recipe => {
      recipe.rating = isNaN(recipe.rating) ? null : recipe.rating;
      recipe.prep_time = isNaN(recipe.prep_time) ? null : recipe.prep_time;
      recipe.cook_time = isNaN(recipe.cook_time) ? null : recipe.cook_time;
      recipe.total_time = isNaN(recipe.total_time) ? null : recipe.total_time;
      if (recipe.nutrients && recipe.nutrients.calories) {
        recipe.nutrients.calories = parseFloat(recipe.nutrients.calories.replace(/[^0-9.]/g, ''));
      }
      return recipe;
    });
    const result = await Recipe.insertMany(recipesToInsert);
    res.status(200).json({ message: `${result.length} recipes imported successfully!`, importedCount: result.length });
  } catch (error) {
    res.status(500).json({ message: 'Error importing data', error: error.message });
  }
});

// GET search recipes (THIS ROUTE MUST BE BEFORE THE :id ROUTE)
app.get('/api/recipes/search', async (req, res) => {
  try {
    const { calories, title, cuisine, total_time, rating } = req.query;
    const query = {};

    // Build the query object based on all parameters
    if (title) {
      query.title = { $regex: title, $options: 'i' };
    }
    if (cuisine) {
      query.cuisine = cuisine;
    }
    if (total_time) {
      const value = parseInt(total_time.replace(/[^0-9]/g, ''));
      if (!isNaN(value)) {
        if (total_time.includes('<=')) query.total_time = { $lte: value };
        else if (total_time.includes('>=')) query.total_time = { $gte: value };
        else query.total_time = value;
      }
    }
    if (rating) {
      const value = parseFloat(rating.replace(/[^0-9.]/g, ''));
      if (!isNaN(value)) {
        if (rating.includes('<=')) query.rating = { $lte: value };
        else if (rating.includes('>=')) query.rating = { $gte: value };
        else query.rating = value;
      }
    }
    if (calories) {
      const op = calories.match(/[<>=]/);
      const val = parseFloat(calories.replace(/[^0-9.]/g, ''));
      if (!isNaN(val)) {
        if (op && op[0] === '<=') query['nutrients.calories'] = { $lte: val };
        else if (op && op[0] === '>=') query['nutrients.calories'] = { $gte: val };
        else query['nutrients.calories'] = val;
      }
    }
    
    // Perform the find operation after all query conditions have been built
    const recipes = await Recipe.find(query);
    res.status(200).json({ data: recipes });
  } catch (error) {
    res.status(500).json({ message: 'Error searching recipes', error: error.message });
  }
});

// GET all recipes with pagination and sorting
app.get('/api/recipes', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;
    const recipes = await Recipe.find({}).sort({ rating: -1 }).skip(skip).limit(limit);
    const total = await Recipe.countDocuments();
    res.status(200).json({ page, limit, total, data: recipes });
  } catch (error) {
    res.status(500).json({ message: 'Error fetching recipes', error: error.message });
  }
});

// GET one recipe by ID
app.get('/api/recipes/:id', async (req, res) => {
  try {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).json({ message: 'Recipe not found' });
    res.status(200).json(recipe);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching recipe', error: error.message });
  }
});

// POST a new recipe (Create)
app.post('/api/recipes', async (req, res) => {
  try {
    const newRecipe = new Recipe(req.body);
    const savedRecipe = await newRecipe.save();
    res.status(201).json(savedRecipe);
  } catch (error) {
    res.status(400).json({ message: 'Error creating recipe', error: error.message });
  }
});

// PUT/PATCH an existing recipe (Update)
app.put('/api/recipes/:id', async (req, res) => {
  try {
    const updatedRecipe = await Recipe.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!updatedRecipe) return res.status(404).json({ message: 'Recipe not found' });
    res.status(200).json(updatedRecipe);
  } catch (error) {
    res.status(400).json({ message: 'Error updating recipe', error: error.message });
  }
});

// DELETE a recipe by ID
app.delete('/api/recipes/:id', async (req, res) => {
  try {
    const deletedRecipe = await Recipe.findByIdAndDelete(req.params.id);
    if (!deletedRecipe) return res.status(404).json({ message: 'Recipe not found' });
    res.status(200).json({ message: 'Recipe deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting recipe', error: error.message });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running in http://localhost:${PORT}/`);
});
