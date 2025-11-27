import { getAllQuestions, createQuestion, deleteAllQuestions } from '../../lib/db.js';

export async function GET() {
  try {
    const questions = getAllQuestions();
    // Add backward compatibility fields
    const formattedQuestions = questions.map(q => ({
      ...q,
      text: q.question, // For backward compatibility
      answer: q.correct_answer, // For backward compatibility
    }));
    return Response.json(formattedQuestions);
  } catch (error) {
    return Response.json(
      { error: 'Failed to fetch questions' },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    
    // Support both old format (text, answer) and new format (country, question, correct_answer, options)
    let country, question, correct_answer, options;
    
    if (body.text && body.answer) {
      // Old format from admin panel
      question = body.text;
      correct_answer = body.answer;
      country = body.answer; // Use answer as country
      options = [body.answer]; // Simple options array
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
    
    const result = createQuestion(country, question, correct_answer, options);
    const newQuestion = {
      id: result.lastInsertRowid,
      text: question, // For backward compatibility
      answer: correct_answer, // For backward compatibility
      country,
      question,
      correct_answer,
      options,
    };
    
    return Response.json(newQuestion, { status: 201 });
  } catch (error) {
    console.error('Add question error:', error);
    return Response.json(
      { error: 'Failed to add question' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    deleteAllQuestions();
    return Response.json({ success: true, message: 'All questions deleted' });
  } catch (error) {
    return Response.json(
      { error: 'Failed to delete questions' },
      { status: 500 }
    );
  }
}
