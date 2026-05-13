
const Book = require("../models/book");



const Genre = require("../models/genre");
const asyncHandler = require("express-async-handler");

const { body, validationResult } = require("express-validator");
// Display list of all Genre.

exports.genre_list = asyncHandler(async (req, res, next) => {
// Fetch all genres from the database
const allGenres = await Genre.findAll();
res.render("genre_list", {
title: "Genre List",
genre_list: allGenre,
});
});



// Display detail page for a specific Genre.
exports.genre_detail = asyncHandler(async (req, res, next) => {
  // Get details of genre and all associated books (in parallel)
  const [genre, booksInGenre] = await Promise.all([
    Genre.findById(req.params.id),
    Book.findByGenreId(req.params.id), // New method using a JOIN
  ]);

  if (genre === null) {
    const err = new Error("Genre not found");
    err.status = 404;
    return next(err);
  }

  res.render("genre_detail", {
    title: "Genre Detail",
    genre: genre,
    genre_books: booksInGenre,
  });
});


// Display Genre create form on GET.
// Display Genre create form on GET.
exports.genre_create_get = (req, res, next) => {
  res.render("genre_form", { 
    title: "Create Genre",
    genre: undefined, // Provide this so the EJS doesn't crash looking for genre.name
    errors: []        // Provide an empty array for the error loop in EJS
  });
};


// Handle Genre create on POST.
exports.genre_create_post = [
  // Validate and sanitize the name field.
  body("name", "Genre name must contain at least 3 characters")
    .trim()
    .isLength({ min: 3 })
    .escape(),

  // Process request after validation and sanitization.
  asyncHandler(async (req, res, next) => {
    // Extract the validation errors from a request.
    const errors = validationResult(req);

    // Create a genre object with escaped and trimmed data.
   const genre = new Genre({ name: req.body.name });

  if (!errors.isEmpty()) {
    // There are errors. Render the form again.
    res.render("genre_form", {
      title: "Create Genre",
      genre: genre,
      errors: errors.array(),
    });
    return;
  } else {
    // Data from form is valid.
    // Check if Genre with same name already exists.
    const genreExists = await Genre.findByName(req.body.name);
    
    if (genreExists) {
      // Genre exists, redirect to its detail page.
      res.redirect(`/catalog/genre/${genreExists.id}`);
    } else {
      // Save the new genre
      const newGenreId = await Genre.save(genre);
      // Redirect to the new genre's detail page
      res.redirect(`/catalog/genre/${newGenreId}`);
    }
  }
  }),
];


// Display Genre delete form on GET.
exports.genre_delete_get = asyncHandler(async (req, res, next) => {
  res.send("NOT IMPLEMENTED: Genre delete GET");
});

// Handle Genre delete on POST.
exports.genre_delete_post = asyncHandler(async (req, res, next) => {
  res.send("NOT IMPLEMENTED: Genre delete POST");
});

// Display Genre update form on GET.
exports.genre_update_get = asyncHandler(async (req, res, next) => {
  res.send("NOT IMPLEMENTED: Genre update GET");
});

// Handle Genre update on POST.
exports.genre_update_post = asyncHandler(async (req, res, next) => {
  res.send("NOT IMPLEMENTED: Genre update POST");
});
