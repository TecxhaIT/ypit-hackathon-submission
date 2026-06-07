'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class learning_outcome_marks extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.subject_learning_outcome,{foreignKey:"subject_learning_outcome_id"})
      this.belongsTo(models.performance_level,{foreignKey:'performance_level_id'})
    }
  }
  learning_outcome_marks.init({
    student_id: DataTypes.INTEGER,
    exam_id: DataTypes.INTEGER,
    subject_learning_outcome_id: DataTypes.INTEGER,
    score: DataTypes.INTEGER,
    performance_level_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'learning_outcome_marks',
    tableName: 'learning_outcome_marks'
  });
  return learning_outcome_marks;
};