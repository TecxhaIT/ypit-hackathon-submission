'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class local_quiz extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.quiz,{foreignKey:'quiz_id',type:DataTypes.STRING,onDelete:"CASCADE"})
      this.belongsTo(models.users,{foreignKey:'author'})
      this.belongsTo(models.quiz_settings,{foreignKey:"quiz_id"})
      this.belongsTo(models.grade_levels,{foreignKey:"class_id"})
      this.belongsTo(models.subjects,{foreignKey:'subject_id'})
      this.belongsTo(models.marking_periods,{foreignKey:'marking_period_id'})
      this.belongsTo(models.schools,{foreignKey:'school_id'})
    }
  }
  local_quiz.init({
    name:DataTypes.STRING,
    description:DataTypes.TEXT,
    exam_id: DataTypes.INTEGER,
    quiz_id: DataTypes.STRING,
    school_id:DataTypes.INTEGER,
    type:DataTypes.STRING,
    subject_id:DataTypes.INTEGER,
    class_id:DataTypes.INTEGER,
    section_id:DataTypes.INTEGER,
    acad_year_id:DataTypes.INTEGER,
    marking_period_id:DataTypes.INTEGER,
    author:DataTypes.INTEGER,
    school_type_id:DataTypes.INTEGER,
    class_template_id:DataTypes.INTEGER,
    marking_period_type_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'local_quiz',
    tableName: 'local_quizzes'
  });
  return local_quiz;
};