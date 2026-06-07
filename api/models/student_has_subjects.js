'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class student_has_subjects extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.StudentRecords,{foreignKey:'student_id'})
      this.belongsTo(models.subjects,{foreignKey:'subject_id'})
      this.belongsTo(models.academic_calendar,{foreignKey:'acad_year_id'})
    }
  }
  student_has_subjects.init({
    student_id: DataTypes.INTEGER,
    subject_id: DataTypes.INTEGER,
    acad_year_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'student_has_subjects',
    tableName: 'student_has_subjects'

  });
  return student_has_subjects;
};