import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../../config/env.js";
import { httpStatus } from "../../constants/http.js";
import { db } from "../../lib/db.js";
import { AppError } from "../../middleware/error-handler.js";
import type {
  ChangePasswordInput,
  LoginInput,
  SignupInput,
  UpdateProfileInput,
} from "./auth.schema.js";

export async function signupService(payload: SignupInput) {
  const existing = await db.user.findUnique({
    where: { email: payload.email.toLowerCase().trim() },
  });

  if (existing) {
    throw new AppError(
      "An account with this email already exists.",
      httpStatus.conflict,
    );
  }

  const hashedPassword = await bcrypt.hash(payload.password, 10);

  const user = await db.user.create({
    data: {
      name: payload.name.trim(),
      email: payload.email.toLowerCase().trim(),
      password: hashedPassword,
      language: payload.language ?? "en",
      photoUrl: payload.photoUrl ?? null,
      role: "member",
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      language: true,
      photoUrl: true,
      createdAt: true,
    },
  });

  const accessToken = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role as "admin" | "member",
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN as unknown as number,
    },
  );

  return {
    accessToken,
    user,
  };
}

export async function loginService(payload: LoginInput) {
  const user = await db.user.findUnique({
    where: { email: payload.email.toLowerCase().trim() },
  });

  if (!user) {
    throw new AppError("Invalid email or password.", httpStatus.unauthorized);
  }

  const isPasswordValid = await bcrypt.compare(payload.password, user.password);
  // Fallback for seed plain passwords if not bcrypt hashed
  const isPlainMatch = payload.password === user.password;

  if (!isPasswordValid && !isPlainMatch) {
    throw new AppError("Invalid email or password.", httpStatus.unauthorized);
  }

  const userProfile = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as "admin" | "member",
    language: user.language,
    photoUrl: user.photoUrl,
    createdAt: user.createdAt,
  };

  const accessToken = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role as "admin" | "member",
    },
    env.JWT_SECRET,
    {
      expiresIn: env.JWT_EXPIRES_IN as unknown as number,
    },
  );

  return {
    accessToken,
    user: userProfile,
  };
}

export async function getMeService(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      language: true,
      photoUrl: true,
      createdAt: true,
    },
  });

  if (!user) {
    throw new AppError("User not found.", httpStatus.notFound);
  }

  return user;
}

export async function updateProfileService(
  userId: string,
  payload: UpdateProfileInput,
) {
  if (payload.email) {
    const existing = await db.user.findUnique({
      where: { email: payload.email.toLowerCase().trim() },
    });
    if (existing && existing.id !== userId) {
      throw new AppError(
        "This email address is already in use.",
        httpStatus.conflict,
      );
    }
  }

  const user = await db.user.update({
    where: { id: userId },
    data: {
      ...(payload.name !== undefined ? { name: payload.name.trim() } : {}),
      ...(payload.email !== undefined
        ? { email: payload.email.toLowerCase().trim() }
        : {}),
      ...(payload.language !== undefined ? { language: payload.language } : {}),
      ...(payload.photoUrl !== undefined ? { photoUrl: payload.photoUrl } : {}),
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      language: true,
      photoUrl: true,
      createdAt: true,
    },
  });

  return user;
}

export async function deleteAccountService(userId: string) {
  const user = await db.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError("User not found.", httpStatus.notFound);
  }

  await db.user.delete({
    where: { id: userId },
  });

  return { message: "Account and associated data deleted successfully." };
}

export async function changePasswordService(
  userId: string,
  payload: ChangePasswordInput,
) {
  const user = await db.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new AppError("User not found.", httpStatus.notFound);
  }

  const isPasswordValid = await bcrypt.compare(
    payload.currentPassword,
    user.password,
  );
  const isPlainMatch = payload.currentPassword === user.password;

  if (!isPasswordValid && !isPlainMatch) {
    throw new AppError("Current password is incorrect.", httpStatus.badRequest);
  }

  const newHashedPassword = await bcrypt.hash(payload.newPassword, 10);

  await db.user.update({
    where: { id: userId },
    data: { password: newHashedPassword },
  });

  return { message: "Password updated successfully." };
}

export async function getSavedDestinationsService(userId: string) {
  const saved = await db.savedDestination.findMany({
    where: { userId },
    include: {
      city: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return saved.map((s) => ({
    id: s.id,
    cityId: s.cityId,
    savedAt: s.createdAt,
    city: s.city,
  }));
}

export async function toggleSavedDestinationService(
  userId: string,
  cityId: string,
) {
  const city = await db.city.findUnique({
    where: { id: cityId },
  });

  if (!city) {
    throw new AppError("City not found.", httpStatus.notFound);
  }

  const existing = await db.savedDestination.findUnique({
    where: {
      userId_cityId: {
        userId,
        cityId,
      },
    },
  });

  if (existing) {
    await db.savedDestination.delete({
      where: {
        id: existing.id,
      },
    });

    return {
      isSaved: false,
      message: `${city.name} removed from saved destinations.`,
    };
  }

  await db.savedDestination.create({
    data: {
      userId,
      cityId,
    },
  });

  return {
    isSaved: true,
    message: `${city.name} added to saved destinations.`,
  };
}
