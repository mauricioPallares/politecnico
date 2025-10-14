import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';

@Injectable()
export class FirebaseService {
  private readonly firestore: admin.firestore.Firestore;

  constructor(private configService: ConfigService) {
    // Inicializar Firebase Admin SDK
    if (!admin.apps.length) {
      const serviceAccount = {
        projectId: this.configService.get<string>('FIREBASE_PROJECT_ID'),
        privateKey: this.configService
          .get<string>('FIREBASE_PRIVATE_KEY')
          ?.replace(/\\n/g, '\n'),
        clientEmail: this.configService.get<string>('FIREBASE_CLIENT_EMAIL'),
      };

      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: serviceAccount.projectId,
      });
    }

    this.firestore = admin.firestore();
  }

  getFirestore(): admin.firestore.Firestore {
    return this.firestore;
  }

  // Métodos de utilidad para operaciones comunes

  private convertTimestamps(value: any): any {
    if (value === null || value === undefined) return value;

    // Firestore Timestamp instance
    if (value instanceof admin.firestore.Timestamp) {
      return value.toDate().toISOString();
    }

    // Plain object potentially containing timestamps
    if (typeof value === 'object' && !Array.isArray(value)) {
      const result: Record<string, any> = {};
      for (const [k, v] of Object.entries(value)) {
        result[k] = this.convertTimestamps(v);
      }
      return result;
    }

    // Array of potential timestamps
    if (Array.isArray(value)) {
      return value.map((item) => this.convertTimestamps(item));
    }

    return value;
  }
  async createDocument(
    collection: string,
    data: any,
    docId?: string,
  ): Promise<string> {
    try {
      if (docId) {
        await this.firestore.collection(collection).doc(docId).set(data);
        return docId;
      } else {
        const docRef = await this.firestore.collection(collection).add(data);
        return docRef.id;
      }
    } catch (error) {
      throw new Error(`Error creating document: ${error.message}`);
    }
  }

  async getDocument(collection: string, docId: string): Promise<any> {
    try {
      const doc = await this.firestore.collection(collection).doc(docId).get();
      if (!doc.exists) {
        return null;
      }
      const data = doc.data();
      return this.convertTimestamps({ id: doc.id, ...data });
    } catch (error) {
      throw new Error(`Error getting document: ${error.message}`);
    }
  }

  async getAllDocuments(collection: string): Promise<any[]> {
    try {
      const snapshot = await this.firestore.collection(collection).get();
      return snapshot.docs.map((doc) =>
        this.convertTimestamps({ id: doc.id, ...doc.data() }),
      );
    } catch (error) {
      throw new Error(`Error getting documents: ${error.message}`);
    }
  }

  async updateDocument(
    collection: string,
    docId: string,
    data: any,
  ): Promise<void> {
    try {
      await this.firestore.collection(collection).doc(docId).update(data);
    } catch (error) {
      throw new Error(`Error updating document: ${error.message}`);
    }
  }

  async deleteDocument(collection: string, docId: string): Promise<void> {
    try {
      await this.firestore.collection(collection).doc(docId).delete();
    } catch (error) {
      throw new Error(`Error deleting document: ${error.message}`);
    }
  }

  async queryDocuments(
    collection: string,
    field: string,
    operator: admin.firestore.WhereFilterOp,
    value: any,
  ): Promise<any[]> {
    try {
      const snapshot = await this.firestore
        .collection(collection)
        .where(field, operator, value)
        .get();

      return snapshot.docs.map((doc) =>
        this.convertTimestamps({ id: doc.id, ...doc.data() }),
      );
    } catch (error) {
      throw new Error(`Error querying documents: ${error.message}`);
    }
  }
}