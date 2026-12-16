import { expansionPrediction } from './expansion';

const predictions: Record<string, [string, string, string, string]> = {
  'les-01-01': ["A clinic rejects dates that don’t match YYYY-MM-DD. Which approach fits?","A fixed format rule","A neural network","A rule checks the required pattern without training on examples."],
  'les-01-02': ["A review tool labels a message, then writes a reply. Which operation is generative?","Writing the reply","Choosing the sentiment label","Generating creates new text. Choosing a label is classification."],
  'les-01-03': ["The context window holds 100 tokens. Your prompt uses 70. How many tokens remain for the reply?","30 tokens","100 tokens","The prompt and output share the same context window: 100 − 70 = 30."],
  'les-01-04': ["A support request includes a voice note. What makes its words available to a text-only model?","Transcribe the audio","Extract text from an image","Speech-to-text converts spoken words into text; image text extraction works on screenshots."],
  'les-01-05': ["An order lookup returns the status needed to answer the user. What should the agent do next?","Report the result and stop","Repeat the same tool call","The observation satisfies the goal. Stop rather than spending more tool calls."],
  'les-01-06': ["A campus assistant must answer from frequently updated policies. Which approach fits?","Retrieve the relevant policy before answering","Answer from model memory alone","Retrieval grounds the answer in the current source without retraining the model."],
  'les-02-01': ["The incoming category is “ Billing ” and the target is “billing”. What makes them match?","Strip whitespace and lowercase both labels","Lowercase without stripping whitespace","Case conversion leaves the outside spaces intact. Strip those spaces before comparing."],
  'les-02-02': ["Two catalog lookups use independent IDs. Which approach can overlap their wait times?","Schedule both with asyncio.gather","Await the first before starting the second","Independent I/O can overlap; dependent lookups still need ordered awaits."],
  'les-02-03': ["The API returns HTTP 200, but the body is malformed JSON. What should the automation do?","Reject the body and handle the parse error","Treat the body as valid because the status is 200","A successful status and valid data are separate checks."],
};

export function getLessonPrediction(lessonId: string) {
  const item = predictions[lessonId];
  if (!item) {
    const question = expansionPrediction(lessonId);
    if (!question) return undefined;
    const [prompt, options, correctIndex, explanation] = question;
    return { prompt, options, correctIndex, explanation };
  }
  const [prompt, correct, distractor, explanation] = item;
  const correctIndex = Number(lessonId.slice(-1)) % 2;
  return { prompt, correctIndex, options: correctIndex ? [distractor, correct] : [correct, distractor], explanation };
}
