'use strict';


const {Model} = require('sequelize')
module.exports = (sequelize,DataTypes)=>{
  class exam_records extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.StudentRecords,{foreignKey:'student_id'})
      this.belongsTo(models.academic_calendar,{foreignKey:'acad_year_id'})
      this.belongsTo(models.exams,{foreignKey:'exam_id'})
      this.belongsTo(models.sections,{foreignKey:'section_id'})
      this.belongsTo(models.grade_levels,{foreignKey:'my_class_id'})
      this.belongsTo(models.remarks,{foreignKey:'p_comment',as:"principalComment"})
      this.belongsTo(models.remarks,{foreignKey:'t_comment',as:"teacherComment"})
      this.belongsTo(models.BehavioralRecordSummaryLegend,{foreignKey:'skills_score_id'})
    }
  }
  exam_records.init({
    exam_id: DataTypes.INTEGER,
    student_id: DataTypes.INTEGER,
    my_class_id: DataTypes.INTEGER,
    section_id: DataTypes.INTEGER,
    total: DataTypes.INTEGER,
    ave: DataTypes.STRING,
    class_ave: DataTypes.STRING,
    pos: DataTypes.INTEGER,
    skills:DataTypes.JSON,
    skills_score_id:DataTypes.JSON,
    behavior_notes:DataTypes.STRING,
    behavior_comments:DataTypes.STRING,
    comment_type:DataTypes.STRING,
    t_text_comment:DataTypes.STRING,
    p_text_comment:DataTypes.STRING,
    p_comment: DataTypes.INTEGER,
    t_comment: DataTypes.INTEGER,
    published:DataTypes.BOOLEAN,
    acad_year_id: DataTypes.INTEGER,
    owner_id: DataTypes.INTEGER,
  }, {
    sequelize,
    modelName: 'exam_records',
    tableName: "exam_records"

  });
  return exam_records;
  }