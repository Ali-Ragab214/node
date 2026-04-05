import {
  getAllUsersService,
  updateUserRoleService,
  deleteUserService,
} from "../services/user.service.js";

export const getAllusers = async (req, res, next) => {
  try {
    const users = await getAllUsersService();
    res.status(200).json({
      message: "Users retrieved successfully",
      count: users.length,
      users,
    });
  } catch (err) {
    next(err);
  }
};

// edit on user role
export const updateUserRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    // Admin cannot change their own role using this route to avoid locking themselves out
    if (req.user.id === userId) {
      return res
        .status(403)
        .json({ message: "You cannot change your own role" });
    }

    const updatedUser = await updateUserRoleService(userId, role);
    res.status(200).json({
      message: "User role updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    next(err);
  }
};

// delete user
export const deleteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;

    // Admin cannot delete themselves
    if (req.user.id === userId) {
      return res.status(403).json({ message: "You cannot delete yourself" });
    }

    const result = await deleteUserService(userId);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
};
