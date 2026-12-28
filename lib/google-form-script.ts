/**
 * Runs inside Google Apps Script, not here: people paste it there to export a form.
 * Google calls long answers PARAGRAPH_TEXT, the CRM import calls them PARAGRAPH.
 */
export const googleFormScript = `function exportFormToJson() {
  var items = FormApp.getActiveForm().getItems();
  var questions = [];
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var type = item.getType().toString();
    var q = { title: item.getTitle(), type: type, points: 1, choices: [], answers: [] };

    if (type === "MULTIPLE_CHOICE" || type === "CHECKBOX") {
      var choiceItem = type === "MULTIPLE_CHOICE" ? item.asMultipleChoiceItem() : item.asCheckboxItem();
      var choices = choiceItem.getChoices();
      q.points = choiceItem.getPoints() || 1;
      for (var j = 0; j < choices.length; j++) {
        q.choices.push(choices[j].getValue());
        if (choices[j].isCorrectAnswer()) q.answers.push(choices[j].getValue());
      }
    } else if (type === "TEXT") {
      q.points = item.asTextItem().getPoints() || 1;
    } else if (type === "PARAGRAPH_TEXT") {
      q.type = "PARAGRAPH";
      q.points = item.asParagraphTextItem().getPoints() || 1;
    } else {
      continue;
    }
    questions.push(q);
  }
  Logger.log(JSON.stringify(questions, null, 2));
}`;
