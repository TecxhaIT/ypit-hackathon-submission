'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class quiz_response_type_cloze extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.quiz,{foreignKey:'quiz_id',type:DataTypes.STRING})

    }
  }
  quiz_response_type_cloze.init({
    question_id: DataTypes.INTEGER,
    quiz_id: DataTypes.STRING,
    question_text: DataTypes.TEXT,
    incomplete_text: DataTypes.TEXT,
    correct_option: DataTypes.TEXT
  }, {
    sequelize,
    modelName: 'quiz_response_type_cloze',
    tableName: 'quiz_response_type_clozes'
  });
  return quiz_response_type_cloze;
};