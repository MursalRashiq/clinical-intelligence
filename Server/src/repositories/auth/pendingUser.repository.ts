import PendingUser, { IPendingUser } from '../../models/User/pendingUser.model';

export class PendingUserRepository {
  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  async findByEmail(email: string): Promise<IPendingUser | null> {
    const normalizedEmail = this.normalizeEmail(email);
    return PendingUser.findOne({ Email: normalizedEmail });
  }

  async createOrUpdate(data: Partial<IPendingUser>): Promise<IPendingUser | null> {
    if (!data.Email) {
      throw new Error('Email is required');
    }

    const normalizedEmail = this.normalizeEmail(data.Email);

    return PendingUser.findOneAndUpdate(
      { Email: normalizedEmail },
      { ...data, Email: normalizedEmail },
      { upsert: true, new: true },
    );
  }

  async deleteByEmail(email: string): Promise<void> {
    await PendingUser.deleteOne({ Email: email });
  }
}