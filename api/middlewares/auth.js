module.exports = (req, res, next) => {
  const userId = Number(req.headers['x-user-id'] || req.query.user_id || 1);
  const userType = req.headers['x-user-type'] || req.query.user_type || 'parent';
  const ownerId = Number(req.headers['x-owner-id'] || req.query.owner_id || 1);
  const schoolId = Number(req.headers['x-school-id'] || req.query.school_id || 1);

  req.user = {
    id: userId,
    user_type: userType,
    owner_id: ownerId,
    school_id: schoolId,
  };

  next();
};
