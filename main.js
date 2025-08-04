
const EMOJIS16 = ['admire.png', 'admire.png', 'cheer.png', 'cheer.png', 'cry.png', 'cry.png', 'heart.png', 'heart.png',
  'solute.png', 'solute.png', 'laugh.png', 'laugh.png', 'confused.png', 'confused.png', 'shock.png', 'shock.png'];
const EMOJIS12 = ['admire.png', 'admire.png', 'cheer.png', 'cheer.png', 'cry.png', 'cry.png', 'heart.png', 'heart.png',
  'solute.png', 'solute.png', 'laugh.png', 'laugh.png'];


let IMAGES_CHANGING_INTERVEL_FUNCTION;

let emojis = shuffle(EMOJIS12);

let currentFlippedCards = [];
let stayedFlippedCards = [];
let lastClicked = 0;
let score;
let clickCount = 0;

beforeGameStart();
document.getElementById('start').addEventListener('click', handleGameStart);


/** Shuffle array items in-place and return shuffled array. */
function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    // generate a random index between 0 and i
    let j = Math.floor(Math.random() * i);
    // swap item at i <-> item at j
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

/** Shuffle the display cards before game starts. */
function beforeGameStart() {

  const IMAGES_CHANGING_INTERVEL_MILISECONDS = 1500;
  createCardsBeforeGameStart(emojis);
  IMAGES_CHANGING_INTERVEL_FUNCTION = setInterval(() => setNewImages(emojis), IMAGES_CHANGING_INTERVEL_MILISECONDS);

  // handle score;
  score = localStorage.getItem('last-score');
  if (score) {
    document.getElementById('last-score').innerText = `YOUR LAST SCORE: ${score}`;
  }
}

/** Create face-up cards(with id) to be displayed before game. */
function createCardsBeforeGameStart(emojis) {

  const gameBoard = document.getElementById("game");

  for (let i = 0; i < emojis.length; i++) {
    let card = createCard(emojis[i], true);
    card.id = i + 1;
    gameBoard.appendChild(card);
  }
}


/** Create a card. cardFacedUp is a boolean value: true indicates creating a face-up card */
function createCard(imageURL, cardFacedUp) {

  let flipCard = document.createElement('div');
  flipCard.classList.add('flip-card');
  let flipCardInner = document.createElement('div');
  flipCardInner.classList.add('flip-card-inner');

  if (cardFacedUp) {
    flipCardInner.classList.add('card-face-up');
  }

  flipCard.appendChild(flipCardInner);

  let flipCardFront = document.createElement('div');
  flipCardFront.classList.add('flip-card-front');

  let flipCardBack = document.createElement('div');
  flipCardBack.classList.add('flip-card-back');

  let imageDescription = imageURL.split('.')[0];
  let image = document.createElement('img');
  image.src = `./images/${imageURL}`;
  image.alt = `emoji of ${imageDescription}`;
  image.classList.add('image');

  flipCardBack.append(image);
  flipCardInner.append(flipCardFront, flipCardBack);

  return flipCard;
  //   <div class="flip-card">
  //   <div class="flip-card-inner">
  //     <div class="flip-card-front"></div>
  //     <div class="flip-card-back"><img src='./image/imageName.png'></div>
  //   </div>
  //   </div>
}

//** Shuffle the card images. */
//After the game starts(when onHandleCardClick is passed), cards can be clicked.
function setNewImages(imageDeck, onHandleCardClick) {
  let images = document.querySelectorAll('.image');
  emojis = shuffle(imageDeck);

  for (let i = 0; i < images.length; i++) {
    let imageDescription = emojis[i].split('.')[0];
    images[i].src = `./images/${emojis[i]}`;
    images[i].alt = `emoji of ${imageDescription}`;

    if (onHandleCardClick) {
      document.getElementById(i + 1).setAttribute('emoji', imageDescription);
      document.getElementById(i + 1).addEventListener('click', onHandleCardClick);
      //console.log(document.getElementById(i + 1));
    }

  }
}

//** Game starts */
function handleGameStart() {

  const FLIP_CARD_INTERVEL = 100;
  let gameBoard = document.getElementById('game');
  let cards = gameBoard.childNodes;

  score = 0;
  document.getElementById('score').innerText = `SCORE: ${score}`;
  document.getElementById('last-score').remove();

  clearInterval(IMAGES_CHANGING_INTERVEL_FUNCTION);// stop changing the card images
  flipCardDownWithAnIntervel(cards, FLIP_CARD_INTERVEL, true); // flip the cards down
  h1Animation();

  // After all the cards being flipped down.
  // shuffle the images after all the cards flipped, launch game start animation.
  // switch start button to end button(end button terminates the game earlier) */
  setTimeout(() => {
    setNewImages(emojis, handleCardClick);
    shakeAndBounceOutAnimation('Game Start!!');
    switchButtonAndEventListener('start', 'end', handleGameStart, handleGameTerminate);
  }, FLIP_CARD_INTERVEL * (emojis.length + 1));

}

//** Game restarts */
function handleGameReStart() {

  const FLIP_CARD_INTERVEL = 100;
  let gameBoard = document.getElementById('game');
  let cards = gameBoard.childNodes;
  stayedFlippedCards = [];
  score = 0;

  // matched cards remove red border after game being restarted.
  for (let card of cards) {
    if (card.classList.contains('red-border')) {
      card.classList.remove('red-border');
    }
  }

  flipCardDownWithAnIntervel(cards, FLIP_CARD_INTERVEL, true); // flip face-up cards down

  // after all the cards being flipped down
  setTimeout(() => {
    setNewImages(emojis, handleCardClick);
    shakeAndBounceOutAnimation('Game Restart!!');
    switchButtonAndEventListener('reStart', 'end', handleGameReStart, handleGameTerminate);
    document.getElementById('score').innerText = `SCORE: ${score}`;
  }, FLIP_CARD_INTERVEL * (emojis.length + 1));
}

//** Terminate the game */
function handleGameTerminate() {

  const FLIP_CARD_INTERVEL = 100;
  let gameBoard = document.getElementById('game');
  let cards = gameBoard.childNodes;

  // matched cards will have red border after game being terminated.
  for (let card of stayedFlippedCards) {
    card.classList.add('red-border');
  }

  flipCardDownWithAnIntervel(cards, FLIP_CARD_INTERVEL, false);// flip face-down cards up

  // after all the cards being flipped up
  setTimeout(() => {
    switchButtonAndEventListener('end', 'reStart', handleGameTerminate, handleGameReStart);
    localStorage.setItem('last-score', score);
  }, FLIP_CARD_INTERVEL * (cards.length - stayedFlippedCards.length));
}


// Flip cards up or down.
function flipCardDownWithAnIntervel(cards, interval, flipCardDown) {

  flipCards(cards, 0);

  function flipCards(arr, i) {
    if (i < arr.length) {
      setTimeout(function () {

        if (flipCardDown) {
          if (arr[i].firstElementChild.classList.contains('card-face-up')) {
            arr[i].firstElementChild.classList.remove('card-face-up');
          }
        } else {
          if (!arr[i].firstElementChild.classList.contains('card-face-up')) {
            arr[i].firstElementChild.classList.add('card-face-up');
          }
        }

        flipCards(arr, i + 1);
      }, interval);
    }
  }
}

/** Handle clicking on a card */

function handleCardClick(evt) {

  const FOUND_MATCH_WAIT_MSECS = 1000;
  const FIRST_TO_SECOND_CLICK_WAIT_MSECS = 300;
  const SECOND_TO_NEXT_CLICK_WAIT_MSECS = 1000;

  clickCount++;
  let timeNow = (new Date()).getTime();

  // After clicked card1, user has to wait 0.3 seconds to click card2.
  // After clicled card2, user also has to wait 1s to start another round.
  if ((clickCount % 2 == 0 && timeNow > (lastClicked + FIRST_TO_SECOND_CLICK_WAIT_MSECS)) || (clickCount % 2 == 1 && timeNow > (lastClicked + SECOND_TO_NEXT_CLICK_WAIT_MSECS))) {

    let currentCardId = evt.currentTarget.id;
    let card = evt.currentTarget;


    if ((currentFlippedCards.length == 0) || (currentFlippedCards.length == 1 && currentFlippedCards[0] != currentCardId)) {
      currentFlippedCards.push(card.id);
      flipCard(card);
    }

    if (currentFlippedCards.length == 2) {

      let card1 = document.getElementById(currentFlippedCards[0]);
      let card2 = document.getElementById(currentFlippedCards[1]);

      if (card1.getAttribute('emoji') != card2.getAttribute('emoji')) {
        setTimeout(() => { unFlipCard(card1); unFlipCard(card2); }, FOUND_MATCH_WAIT_MSECS);
      } else {

        // stayedFlippedCards array collects cards that stay face-up.
        stayedFlippedCards.push(card1);
        stayedFlippedCards.push(card2);

        // remove click event listeners
        card1.removeEventListener('click', handleCardClick);
        card2.removeEventListener('click', handleCardClick);

        // handle score;
        score += 5;
        setTimeout(() => document.getElementById('score').innerText = `SCORE: ${score}`, 500);

        // user found all the matches
        if (stayedFlippedCards.length == emojis.length) {
          gameEndedAnimation('Congrarulations!!');
          localStorage.setItem('last-score', score);
          switchButtonAndEventListener('end', 'reStart', handleGameTerminate, handleGameReStart);
          stayedFlippedCards = [];
        }
      }
      // If 2 cards are not matched, wait for 1 second to flip them down.
      setTimeout(() => { currentFlippedCards = []; }, FOUND_MATCH_WAIT_MSECS);
    }

    lastClicked = timeNow;

  }
  else {
    clickCount--;
  }
}

/** Flip a card face-up. */
function flipCard(card) {
  card.firstElementChild.classList.add('card-face-up');
}

/** Flip a card face-down. */

function unFlipCard(card) {
  card.firstElementChild.classList.remove('card-face-up');
}

//**  Animation */

function h1Animation() {
  document.querySelector('h1').classList.remove('hithere');
  document.querySelector('h1').classList.add('fade-in');
}

function shakeAndBounceOutAnimation(text) {

  const SHAKE_END_BOUNCE_OUT_START_TIME = 1000;
  const REMOVE_ANIMATION_AND_TEXT_TIME = 2000;

  document.getElementById('mark').innerText = text;
  document.getElementById('mark').classList.add('shake');
  setTimeout(() => { document.getElementById('mark').classList.add('bounce-out'); }, SHAKE_END_BOUNCE_OUT_START_TIME);
  setTimeout(() => {
    document.getElementById('mark').innerText = '';
    document.getElementById('mark').classList.remove('shake');
    document.getElementById('mark').classList.remove('bounce-out');
  },
    REMOVE_ANIMATION_AND_TEXT_TIME);
}

function gameEndedAnimation(text) {

  const SHAKE_AND_TEXT_SHOW_TIME = 1000;
  const SHAKE_END_TIME = 2000;

  setTimeout(() => {
    document.getElementById('mark').innerText = text;
    document.getElementById('mark').classList.add('shake');
  }, SHAKE_AND_TEXT_SHOW_TIME);

  setTimeout(() => {
    document.getElementById('mark').classList.remove('shake');
  }, SHAKE_END_TIME);
}
//**  Animation */


//**  Handle buttons */

function switchButtonAndEventListener(oldButtonId, newButtonId, oldButtonEventListenerFunction, newButtonEventListenerFunction) {

  const ANIMATION_WHILE_SWITCH_BUTTONS = 'fade-out';
  const EVENT = 'click';

  if (document.getElementById(oldButtonId)) {
    document.getElementById(oldButtonId).classList.add(ANIMATION_WHILE_SWITCH_BUTTONS);
    document.getElementById(oldButtonId).removeEventListener(EVENT, oldButtonEventListenerFunction);
  }

  setTimeout(() => {
    switchButton(oldButtonId, newButtonId);
    document.getElementById(newButtonId).classList.remove(ANIMATION_WHILE_SWITCH_BUTTONS);
    document.getElementById(newButtonId).addEventListener(EVENT, newButtonEventListenerFunction);
  }, 2000);

}

function switchButton(oldButtonId, newButtonId) {

  let TEXTDISPLAY = `${newButtonId} the game`.toUpperCase();

  let oldButton = document.getElementById(oldButtonId);
  oldButton.id = newButtonId;
  document.getElementById(newButtonId).innerText = TEXTDISPLAY;

}
//**  Handle buttons */



