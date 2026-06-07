'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class lesson_plan_review extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.lesson_plan,{foreignKey:'lesson_id'})
      this.belongsTo(models.users,{foreignKey:'reviewer_id',as:'reviewer'})
    }
  }
  lesson_plan_review.init({
    review_status: DataTypes.STRING,
    review_stage: DataTypes.STRING,
    review_comment: DataTypes.TEXT,
    review_score: DataTypes.FLOAT,
    requires_resubmission: DataTypes.BOOLEAN,
    reviewed_at: DataTypes.DATE,
    reviewer_id: DataTypes.INTEGER,
    metadata: DataTypes.JSON,
    scheme_id: DataTypes.INTEGER,
    scheme_content_id: DataTypes.INTEGER,
    lesson_id: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'lesson_plan_review',
  });
  return lesson_plan_review;
};