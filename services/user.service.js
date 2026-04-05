import User from "../models/user.model.js";
import HttpError from "../utils/HttpError.js";

export const getAllUsersService = async () => {
  try {
    const users = await User.find().select("-password");
    return users;
  } catch (err) {
    throw err;
  }
};

export const updateUserRoleService = async (userId, newRole) => {
  try {
    const validRoles = ["user", "author", "admin"];
    if (!validRoles.includes(newRole)) {
      throw new HttpError(400, "Invalid role");
    }

    const user = await User.findById(userId);
    if (!user) {
      throw new HttpError(404, "User not found");
    }

    user.role = newRole;
    await user.save();

    // remove password from returned object
    user.password = undefined;
    return user;
  } catch (err) {
    throw err;
  }
};

export const deleteUserService = async (userId) => {
  try {
    const user = await User.findByIdAndDelete(userId);
    if (!user) {
      throw new HttpError(404, "User not found");
    }
    return { message: "User deleted successfully" };
  } catch (err) {
    throw err;
  }
};
