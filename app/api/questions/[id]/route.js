import { getQuestionById, updateQuestion as updateQuestionInDb, deleteQuestion as deleteQuestionInDb } from '../../../lib/db.js';

export async function PUT(request, { params }) {
  try {
    const { id } = await params;
    const body = await request.json();
    
    // Support both old format (text, answer) and new format
    let country, question, correct_answer, options;
    
    if (body.text && body.answer) {
      // Old format
      question = body.text;
      correct_answer = body.answer;
      country = body.answer;
      options = [body.answer];
    } else if (body.country && body.question && body.correct_answer) {
      // New format
      country = body.country;
      question = body.question;
      correct_answer = body.correct_answer;
      options = body.options || [body.correct_answer];
    } else {
      return Response.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }
    
    const questionId = parseInt(id);
    const existing = getQuestionById(questionId);
    
    if (!existing) {
      return Response.json(
        { error: 'Question not found' },
        { status: 404 }
      );
    }
    
    updateQuestionInDb(questionId, country, question, correct_answer, options);
    const updatedQuestion = getQuestionById(questionId);
    
    // Add backward compatibility fields
    const formatted = {
      ...updatedQuestion,
      text: updatedQuestion.question,
      answer: updatedQuestion.correct_answer,
    };
    
    return Response.json(formatted);
  } catch (error) {
    return Response.json(
      { error: 'Failed to update question' },
      { status: 500 }
    );
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = await params;
    const questionId = parseInt(id);
    
    const existing = getQuestionById(questionId);
    if (!existing) {
      return Response.json(
        { error: 'Question not found' },
        { status: 404 }
      );
    }
    
    const result = deleteQuestionInDb(questionId);
    const success = result.changes > 0;
    
    if (!success) {
      return Response.json(
        { error: 'Failed to delete question' },
        { status: 500 }
      );
    }
    
    return Response.json({ success: true, message: 'Question deleted' });
  } catch (error) {
    return Response.json(
      { error: 'Failed to delete question' },
      { status: 500 }
    );
  }
}
