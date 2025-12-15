import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

// Submit suggestion to Firestore
export const submitSuggestion = async (suggestion, email) => {
  try {
    const docRef = await addDoc(collection(db, 'suggestions'), {
      suggestion: suggestion.trim(),
      email: email || 'anonymous',
      timestamp: serverTimestamp(),
      status: 'pending'
    });

    console.log('Suggestion submitted with ID:', docRef.id);
    return { success: true, id: docRef.id };
  } catch (error) {
    console.error('Error submitting suggestion:', error);
    throw error;
  }
};
