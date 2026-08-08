import { ChatMessage, MigrationJobStatus } from '../types';

export class MigrationSessionDO implements DurableObject {
  private state: DurableObjectState;
  private chatHistory: ChatMessage[] = [];
  private activeJobs: Map<string, MigrationJobStatus> = new Map();

  constructor(state: DurableObjectState, env: any) {
    this.state = state;
    this.state.blockConcurrencyWhile(async () => {
      const storedHistory = await this.state.storage.get<ChatMessage[]>('chatHistory');
      if (storedHistory) {
        this.chatHistory = storedHistory;
      }
    });
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;

    if (path.endsWith('/chat/history')) {
      if (request.method === 'GET') {
        return Response.json({ history: this.chatHistory });
      }
      if (request.method === 'POST') {
        const body: { message: ChatMessage } = await request.json();
        this.chatHistory.push(body.message);
        await this.state.storage.put('chatHistory', this.chatHistory);
        return Response.json({ success: true, count: this.chatHistory.length });
      }
      if (request.method === 'DELETE') {
        this.chatHistory = [];
        await this.state.storage.delete('chatHistory');
        return Response.json({ success: true });
      }
    }

    if (path.endsWith('/job')) {
      if (request.method === 'POST') {
        const job: MigrationJobStatus = await request.json();
        this.activeJobs.set(job.jobId, job);
        await this.state.storage.put(`job_${job.jobId}`, job);
        return Response.json({ success: true });
      }
      if (request.method === 'GET') {
        const jobId = url.searchParams.get('jobId');
        if (jobId) {
          const job = this.activeJobs.get(jobId) || await this.state.storage.get(`job_${jobId}`);
          return Response.json({ job });
        }
      }
    }

    return new Response('Durable Object endpoint not found', { status: 404 });
  }
}
