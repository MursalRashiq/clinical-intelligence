import User, { IUser  } from '../../models/User/user.model';

export class UserRepository {
  private normalizeEmail(email: string): string {
    return email.trim().toLowerCase();
  }

  async findByEmail(email: string): Promise<IUser | null> {
    const normalizedEmail = this.normalizeEmail(email);
    return User.findOne({ Email: normalizedEmail });
  }

  async create(data: Partial<IUser>): Promise<IUser> {
    if (data.Email) {
      data.Email = this.normalizeEmail(data.Email);
    }
    return User.create(data);
  }

    async saveResetOtp(email: string, hashedOtp: string, expiresAt: Date): Promise<IUser | null> {
        return User.findOneAndUpdate(
            { Email: this.normalizeEmail(email) },
            { resetPasswordOtp: hashedOtp, resetPasswordOtpExpiresAt: expiresAt },
            { new: true }
        );
    }

    async updatePasswordAndClearReset(
        userId: string,
        hashedPassword: string
    ): Promise<IUser | null> {
        return User.findByIdAndUpdate(
            userId,
            { Password: hashedPassword, resetPasswordOtp: null, resetPasswordOtpExpiresAt: null },
            { new: true }
        );
    }
}