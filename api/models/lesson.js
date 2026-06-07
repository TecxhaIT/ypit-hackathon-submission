'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class lesson extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.marking_periods,{foreignKey:'marking_period_id'})
      this.belongsTo(models.schools,{foreignKey:'school_id'})
      this.belongsTo(models.subjects,{foreignKey:'subject_id'})
      this.belongsTo(models.academic_calendar,{foreignKey:'acad_year_id'})
      this.belongsTo(models.grade_levels,{foreignKey:'my_class_id'})
      this.belongsTo(models.users,{foreignKey:'added_by'})
    }
  }
  lesson.init({
    title: DataTypes.STRING,
    description: DataTypes.TEXT,
    marking_period_id: DataTypes.INTEGER,
    school_id: DataTypes.INTEGER,
    subject_id: DataTypes.INTEGER,
    acad_year_id: DataTypes.INTEGER,
    my_class_id:DataTypes.INTEGER,
    added_by:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'lesson',
    tableName: 'lessons'

  });
  return lesson;
};