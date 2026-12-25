var numberOfBottles = 99;

while (numberOfBottles >= 0) {
  var bottleCount = numberOfBottles === 0 ? "No more" : numberOfBottles;
  var bottleWord = numberOfBottles === 1 ? "bottle" : "bottles";

  console.log(bottleCount + " " + bottleWord + " of beer on the wall, " + bottleCount + " " + bottleWord + " of beer.");

  if (numberOfBottles > 0) {
    var remainingBottles = numberOfBottles - 1;
    var remainingCount = remainingBottles === 0 ? "no more" : remainingBottles;
    var remainingWord = remainingBottles === 1 ? "bottle" : "bottles";

    console.log("Take one down and pass it around, " + remainingCount + " " + remainingWord + " of beer on the wall.\n");
  } else {
    console.log("Go to the store and buy some more, 99 bottles of beer on the wall.");
  }

  numberOfBottles--;
}