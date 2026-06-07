'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class quiz_questions extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.quiz,{foreignKey:'quiz_id', type:DataTypes.STRING})
      this.hasOne(models.quiz_response_type_cloze,{foreignKey:'question_id', as:'cloze', onDelete:'SET NULL', onUpdate:'SET NULL'})
      this.hasOne(models.quiz_response_type_essay,{foreignKey:'question_id', as:'essay', onDelete:'SET NULL', onUpdate:'SET NULL'})
      this.hasOne(models.quiz_response_type_mcq,{foreignKey:'question_id', as:'mcq', onDelete:'SET NULL', onUpdate:'SET NULL'})
      this.hasOne(models.quiz_response_type_polar,{foreignKey:'question_id', as:'polar', onDelete:'SET NULL', onUpdate:'SET NULL'})
      this.hasMany(models.question_attachment,{foreignKey:'question_id',onDelete:'SET NULL',onUpdate:'SET NULL'})
    }
  }
  quiz_questions.init({
    quiz_id: DataTypes.STRING,
    group_id:DataTypes.INTEGER,
    question_type: DataTypes.STRING,
    total_mark:DataTypes.DECIMAL,
    correct_option:DataTypes.TEXT,
    options:DataTypes.JSON,
    position:DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'quiz_questions',
    tableName: 'quiz_questions'
  });
  return quiz_questions;
};