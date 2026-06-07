'use strict';
 
    const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class Marks extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.exams,{foreignKey:'exam_id'})
      this.belongsTo(models.Grade,{foreignKey:'grade_id'})
      this.belongsTo(models.StudentRecords,{foreignKey:'student_id'})
      this.belongsTo(models.subjects,{foreignKey:'subject_id'})
      this.belongsTo(models.grade_levels,{foreignKey:'my_class_id'})
    }
  }
  Marks.init({
    student_id: DataTypes.INTEGER,
    subject_id: DataTypes.INTEGER,
    my_class_id: DataTypes.INTEGER,
    section_id: DataTypes.INTEGER,
    exam_id: DataTypes.INTEGER,
    ca_score: DataTypes.INTEGER,
    exam_score: DataTypes.INTEGER,
    cum: DataTypes.INTEGER,
    pos:DataTypes.INTEGER,
    breakdown:DataTypes.JSON,
    comments:DataTypes.TEXT,
    grade_id: DataTypes.INTEGER,
    acad_year_id: DataTypes.INTEGER,
    owner_id:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'Marks',
    tableName: "Marks"

  });
  return Marks;
  }