import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UserRepository } from '../../repositories/auth/auth.repository';
import { PendingUserRepository } from '../../repositories/auth/pendingUser.repository';

export class AuthService {
  private userRepository = new UserRepository();
  private pendingUserRepository = new PendingUserRepository();
  
  private generateOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  private generateToken(id: string, role: string): string {
    return jwt.sign(
      { id, role },
      process.env.JWT_SECRET as string,
      { expiresIn: '1d' },
    );
  }

  async register(data: any) {
    const {
      FName,
      LName,
      DateOfBirth,
      PhoneNo,
      BloodGroup,
      Password,
      ConfirmPassword,
      Gender,
      Email,
    } = data;

    if (Password !== ConfirmPassword) {
      throw new Error('Password and Confirm Password do not match');
    }

    const normalizedEmail = Email.trim().toLowerCase();

    const existingUser = await this.userRepository.findByEmail(normalizedEmail);
    if (existingUser) {
      throw new Error('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(Password, 10);
    const otp = this.generateOtp();
    const otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await this.pendingUserRepository.createOrUpdate({
      FName,
      LName,
      DateOfBirth,
      PhoneNo,
      BloodGroup,
      Password: hashedPassword,
      Gender,
      Email: normalizedEmail,
      Role: 'user',
      otp,
      otpExpiresAt,
    });

    return {
      success: true,
      message: 'OTP sent successfully',
      Email,
      otp,
    };
  }

  async verifyOtp(data: { Email: string; otp: string }) {
    if (!data.Email) {
      throw new Error('Email is required for OTP verification');
    }

    const normalizedEmail = data.Email.trim().toLowerCase();
    const pendingUser = await this.pendingUserRepository.findByEmail(normalizedEmail);
    if (!pendingUser) {
      throw new Error('Pending registration not found');
    }

    if (pendingUser.otp !== data.otp) {
      throw new Error('Invalid OTP');
    }

    if (pendingUser.otpExpiresAt && pendingUser.otpExpiresAt < new Date()) {
      throw new Error('OTP expired');
    }

    const newUser = await this.userRepository.create({
      FName: pendingUser.FName ?? "",
      LName: pendingUser.LName ?? "",
      DateOfBirth: pendingUser.DateOfBirth ?? "",
      PhoneNo: pendingUser.PhoneNo ?? "",
      BloodGroup: pendingUser.BloodGroup ?? "",
      Password: pendingUser.Password ?? "",
      Gender: pendingUser.Gender ?? "",
      Email: pendingUser.Email ?? "",
      Role: pendingUser.Role ?? 'user',
      IsActive: true,
    });

    await this.pendingUserRepository.deleteByEmail(normalizedEmail);

    const token = this.generateToken(String(newUser._id), newUser.Role || 'user');

    return {
      success: true,
      message: 'OTP verified successfully',
      user: newUser,
      token,
    };
  }

  async login(data: { Email: string; Password: string }) {
    const { Email, Password } = data;
    const normalizedEmail = Email.trim().toLowerCase();
    const user = await this.userRepository.findByEmail(normalizedEmail);
    if (!user) {
        throw new Error('Invalid email or password');
    }

    if(!user.Password) {
      throw new Error('User does not have a password set');
    }

    const isPasswordMatch = await bcrypt.compare(Password, user.Password);
    if (!isPasswordMatch) {
      throw new Error('Invalid email or password');
    }

    const token = this.generateToken(String(user._id), user.Role || 'user');

    return {
      success: true,
      message: 'Login successful',
      user,
      token,
    };
  }

  async forgotPassword({Email} : { Email: string }) {
    const normalizedEmail = Email.trim().toLowerCase();
    const user = await this.userRepository.findByEmail(normalizedEmail);

    if (!user) {
        throw new Error('User with this email does not exist');
    }

    const otp = this.generateOtp();
    const hashedOtp = await bcrypt.hash(otp, 10);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await this.userRepository.saveResetOtp(Email, hashedOtp, expiresAt)

    return {
        success: true,
        message: 'Password reset OTP sent successfully',
        Email,
        otp,
    };
  }

    async resetPassword( data: {
        Email: string;
        otp: string;
        Password: string;
        ConfirmPassword: string;
    }){
        const { Email, otp, Password, ConfirmPassword } = data;
        if (Password !== ConfirmPassword) {
            throw new Error('Password and Confirm Password do not match');
        }

        const user = await this.userRepository.findByEmail(Email.trim().toLowerCase());

        if(!user || !user.resetPasswordOtp || !user.resetPasswordOtpExpiresAt) {
            throw new Error('No password reset request found for this email');
        }

        if (user.resetPasswordOtpExpiresAt < new Date()) {
            throw new Error('Password reset OTP has expired');
        }

        const isOtpValid = await bcrypt.compare(otp, user.resetPasswordOtp);

        if(!isOtpValid) {
            throw new Error('Invalid password reset OTP');
        }

        await this.userRepository.updatePasswordAndClearReset(
            String(user._id),
            await bcrypt.hash(Password, 10)
        );

        return {
            success: true,
            message: 'Password reset successful',
        }
    }
}

