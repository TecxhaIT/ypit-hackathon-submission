'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class attendanceRecords extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.StudentRecords,{foreignKey:'student_id'})
      this.belongsTo(models.sections,{foreignKey:'section_id'})
      this.belongsTo(models.grade_levels,{foreignKey:'my_class_id'})
    }
  }
  attendanceRecords.init({
    student_id: DataTypes.INTEGER,
    my_class_id: DataTypes.INTEGER,
    section_id:DataTypes.INTEGER,
    school_id:DataTypes.INTEGER,
    acad_year_id: DataTypes.INTEGER,
    marking_period_id: DataTypes.INTEGER,
    week: DataTypes.INTEGER,
    daylight: DataTypes.STRING,
    attendance_status: DataTypes.JSON,
    owner_id:DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'attendanceRecords',
    tableName: 'attendanceRecords',
    indexes: [
      {
        name: 'idx_attendance_composite',
        fields: [
           'section_id','student_id','marking_period_id', 'week', 'daylight'
        ]
      }
    ]
  });
  return attendanceRecords;
};